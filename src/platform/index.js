const platform = process.platform

const isMacOS = platform === 'darwin'
const isWindows = platform === 'win32'

const getPlatformDisplayName = (value = platform) => {
  if (value === 'darwin') {
    return 'macOS'
  }
  if (value === 'win32') {
    return 'Windows'
  }
  if (value === 'linux') {
    return 'Linux'
  }
  return value || 'unknown'
}

const getHeartbeatOpenModeLabel = (value = platform) => {
  return value === 'darwin' ? 'textedit' : 'default-app'
}

module.exports = {
  platform,
  isMacOS,
  isWindows,
  getPlatformDisplayName,
  getHeartbeatOpenModeLabel
}
