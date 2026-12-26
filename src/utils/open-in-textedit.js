const { execFile } = require('node:child_process')
const { getHeartbeatOpenModeLabel } = require('../platform')

const openFileInTextEdit = async ({
  targetPath,
  execFileFn = execFile,
  platform = process.platform
} = {}) => {
  if (typeof targetPath !== 'string' || targetPath.trim().length === 0) {
    throw new Error('targetPath is required to open the file.')
  }
  if (typeof execFileFn !== 'function') {
    throw new Error('execFileFn is required to open the file.')
  }

  const safeTargetPath = targetPath.trim()
  const commandAndArgs =
    platform === 'win32'
      ? { command: 'cmd', args: ['/c', 'start', '', safeTargetPath] }
      : platform === 'darwin'
        ? { command: 'open', args: ['-a', 'TextEdit', safeTargetPath] }
        : { command: 'xdg-open', args: [safeTargetPath] }

  await new Promise((resolve, reject) => {
    execFileFn(commandAndArgs.command, commandAndArgs.args, (error) => {
      if (error) {
        reject(error)
        return
      }
      resolve()
    })
  })

  return { ok: true, targetPath: safeTargetPath }
}

module.exports = {
  openFileInTextEdit,
  getHeartbeatOpenModeLabel
}
