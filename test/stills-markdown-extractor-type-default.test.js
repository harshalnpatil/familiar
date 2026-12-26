const test = require('node:test')
const assert = require('node:assert/strict')

const {
  createStillsMarkdownExtractor,
  createAppleVisionOcrExtractor,
  createWindowsAiOcrExtractor
} = require('../src/screen-stills/stills-markdown-extractor')

test('createStillsMarkdownExtractor uses Apple Vision OCR on macOS', () => {
  const extractor = createStillsMarkdownExtractor({
    platform: 'darwin',
    settings: { stills_markdown_extractor: { type: 'llm' } },
    resolveBinaryPathImpl: async () => '/tmp/familiar-ocr-helper',
    runAppleVisionOcrBinaryImpl: async () => ({ meta: {}, lines: [] }),
    buildMarkdownLayoutFromOcrImpl: () => 'mock markdown'
  })

  assert.equal(extractor.type, 'apple_vision_ocr')
})

test('createStillsMarkdownExtractor uses Windows OCR on win32', () => {
  const extractor = createStillsMarkdownExtractor({
    platform: 'win32',
    settings: { stills_markdown_extractor: { type: 'llm' } },
    resolveBinaryPathImpl: async () => 'C:\\familiar-windows-ocr-helper.exe',
    runWindowsAiOcrBinaryImpl: async () => ({ meta: {}, lines: [] }),
    buildMarkdownLayoutFromOcrImpl: () => 'mock markdown'
  })

  assert.equal(extractor.type, 'windows_ai_text_recognizer')
})

test('apple vision ocr extractor caps parallel batches at 2', () => {
  const extractor = createAppleVisionOcrExtractor({
    settings: { stills_markdown_extractor: { type: 'apple_vision_ocr' } },
    resolveBinaryPathImpl: async () => '/tmp/familiar-ocr-helper',
    runAppleVisionOcrBinaryImpl: async () => ({ meta: {}, lines: [] }),
    buildMarkdownLayoutFromOcrImpl: () => 'mock markdown'
  })

  assert.equal(extractor.execution.maxParallelBatches, 2)
})

test('apple vision extractor passes visible window names into markdown builder', async () => {
  let visibleWindowNamesSeen
  const extractor = createAppleVisionOcrExtractor({
    settings: { stills_markdown_extractor: { type: 'apple_vision_ocr' } },
    resolveBinaryPathImpl: async () => '/tmp/familiar-ocr-helper',
    runAppleVisionOcrBinaryImpl: async () => ({
      meta: {},
      lines: ['test']
    }),
    buildMarkdownLayoutFromOcrImpl: ({ visibleWindowNames }) => {
      visibleWindowNamesSeen = visibleWindowNames
      return 'mock markdown'
    }
  })

  const result = await extractor.extractBatch({
    rows: [{
      id: 1,
      image_path: '/tmp/image.png',
      visible_window_names: JSON.stringify(['Code', 'Google Chrome'])
    }]
  })

  assert.equal(result.get('1')?.markdown, 'mock markdown')
  assert.deepEqual(visibleWindowNamesSeen, ['Code', 'Google Chrome'])
})

test('windows ai extractor passes visible window names into markdown builder', async () => {
  let visibleWindowNamesSeen
  const extractor = createWindowsAiOcrExtractor({
    settings: { stills_markdown_extractor: { type: 'windows_ai_text_recognizer' } },
    resolveBinaryPathImpl: async () => 'C:\\familiar-windows-ocr-helper.exe',
    runWindowsAiOcrBinaryImpl: async () => ({
      meta: { model: 'microsoft.windows.ai.imaging.textrecognizer' },
      lines: ['test']
    }),
    buildMarkdownLayoutFromOcrImpl: ({ visibleWindowNames }) => {
      visibleWindowNamesSeen = visibleWindowNames
      return 'mock markdown'
    }
  })

  const result = await extractor.extractBatch({
    rows: [{
      id: 1,
      image_path: 'C:\\tmp\\image.png',
      visible_window_names: JSON.stringify(['Code', 'Chrome'])
    }]
  })

  assert.equal(result.get('1')?.markdown, 'mock markdown')
  assert.deepEqual(visibleWindowNamesSeen, ['Code', 'Chrome'])
})
