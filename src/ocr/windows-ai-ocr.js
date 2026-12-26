const fs = require('node:fs/promises')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')

const { normalizeAppString } = require('../utils/strings')

const execFileAsync = promisify(execFile)

const escapeForQuotedBullet = (value) => String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')

const buildMarkdownLayoutFromWindowsOcr = ({
  imagePath,
  meta,
  lines,
  appName,
  appBundleId,
  appTitle,
  appLabelSource,
  visibleWindowNames
} = {}) => {
  const width = Number(meta?.image_width) || null
  const height = Number(meta?.image_height) || null
  const resolution = width && height ? `${width}x${height}` : 'unknown'
  const languages =
    Array.isArray(meta?.languages) && meta.languages.length > 0
      ? meta.languages.join(',')
      : 'auto'
  const normalizedAppName = normalizeAppString(appName, 'unknown')
  const normalizedAppBundleId = normalizeAppString(appBundleId, 'unknown')
  const normalizedAppTitle = normalizeAppString(appTitle, 'unknown')
  const normalizedAppLabelSource = normalizeAppString(appLabelSource, 'unknown')
  const normalizedVisibleWindowNames = Array.isArray(visibleWindowNames)
    ? visibleWindowNames.filter((item) => typeof item === 'string')
    : []
  const normalizedVisibleWindowYamlLines =
    normalizedVisibleWindowNames.length > 0
      ? [
          'visible_windows:',
          ...normalizedVisibleWindowNames.map((name) => `  - "${escapeForQuotedBullet(String(name))}"`)
        ]
      : ['visible_windows: []']

  const normalizedLines = Array.isArray(lines)
    ? lines.map((line) => String(line).trim()).filter(Boolean)
    : []
  const ocrLines = normalizedLines.length > 0 ? normalizedLines : ['NO_TEXT_DETECTED']
  const ocrBullets = ocrLines.map((line) => `- "${escapeForQuotedBullet(line)}"`).join('\n')
  const basename = imagePath ? path.basename(imagePath) : 'unknown'
  const modelLabel = typeof meta?.model === 'string' && meta.model.trim().length > 0
    ? meta.model.trim()
    : 'microsoft.windows.ai.imaging.textrecognizer'

  return [
    '---',
    'format: familiar-layout-v0',
    'extractor: windows-ai-ocr',
    `source_image: ${basename}`,
    `screen_resolution: ${resolution}`,
    'grid: unknown',
    `app: ${normalizedAppName}`,
    `app_bundle_id: ${normalizedAppBundleId}`,
    `window_title_raw: ${normalizedAppTitle}`,
    `window_title_norm: ${normalizedAppTitle}`,
    `app_label_source: ${normalizedAppLabelSource}`,
    ...normalizedVisibleWindowYamlLines,
    'url: unknown',
    'ocr_engine: microsoft-windows-ai-textrecognizer',
    `ocr_model: ${modelLabel}`,
    `ocr_languages: ${languages}`,
    '---',
    '# OCR',
    ocrBullets,
    ''
  ].join('\n')
}

const normalizeLanguages = (raw) => {
  if (!raw) {
    return ''
  }
  if (Array.isArray(raw)) {
    return raw.map((value) => String(value).trim()).filter(Boolean).join(',')
  }
  return String(raw)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .join(',')
}

const fileExists = async (candidatePath) => {
  if (!candidatePath) {
    return false
  }
  try {
    const stats = await fs.stat(candidatePath)
    return stats.isFile()
  } catch (_error) {
    return false
  }
}

const resolveWindowsAiOcrBinaryPath = async ({ logger = console } = {}) => {
  const envOverride = process.env.FAMILIAR_WINDOWS_AI_OCR_BINARY
  if (envOverride && (await fileExists(envOverride))) {
    return envOverride
  }

  const resourcesPath = typeof process.resourcesPath === 'string' ? process.resourcesPath : ''
  if (resourcesPath) {
    const packagedCandidate = path.join(resourcesPath, 'familiar-windows-ocr-helper.exe')
    if (await fileExists(packagedCandidate)) {
      return packagedCandidate
    }
  }

  const repoRoot = path.resolve(__dirname, '..', '..')
  const devCandidates = [
    path.join(repoRoot, 'scripts', 'bin', 'familiar-windows-ocr-helper.exe'),
    path.join(
      repoRoot,
      'scripts',
      'windows-ai-ocr-helper',
      'bin',
      'Release',
      'net8.0-windows10.0.26100.0',
      'win-x64',
      'publish',
      'familiar-windows-ocr-helper.exe'
    )
  ]

  for (const candidatePath of devCandidates) {
    if (await fileExists(candidatePath)) {
      return candidatePath
    }
  }

  logger.warn('Windows AI OCR helper binary not found', {
    env: envOverride || null,
    resourcesPath: resourcesPath || null,
    devCandidates
  })
  return ''
}

const runWindowsAiOcrBinary = async ({ binaryPath, imagePath, languages } = {}) => {
  if (!binaryPath) {
    throw new Error('Windows AI OCR binary path required.')
  }
  if (!imagePath) {
    throw new Error('Windows AI OCR image path required.')
  }

  const resolvedLanguages = normalizeLanguages(languages)
  const args = ['--image', imagePath]
  if (resolvedLanguages) {
    args.push('--languages', resolvedLanguages)
  }

  const { stdout } = await execFileAsync(binaryPath, args, {
    maxBuffer: 1024 * 1024 * 50
  })

  let parsed
  try {
    parsed = JSON.parse(stdout)
  } catch (error) {
    throw new Error(
      `Failed to parse Windows OCR JSON output. stdout begins with: ${JSON.stringify(
        String(stdout).slice(0, 200)
      )}`
    )
  }

  const meta = parsed?.meta && typeof parsed.meta === 'object' ? parsed.meta : {}
  const linesOut = Array.isArray(parsed?.lines) ? parsed.lines : []
  return { meta, lines: linesOut, raw: parsed }
}

module.exports = {
  buildMarkdownLayoutFromWindowsOcr,
  normalizeLanguages,
  resolveWindowsAiOcrBinaryPath,
  runWindowsAiOcrBinary
}
