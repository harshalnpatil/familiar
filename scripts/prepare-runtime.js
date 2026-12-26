const { spawnSync } = require('node:child_process')

const platform = process.platform

const run = (command, args) => {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: platform === 'win32'
  })
  if (result.status !== 0) {
    process.exit(result.status || 1)
  }
}

run('npm', ['run', 'react:build:dashboard'])

if (platform === 'darwin') {
  run('npm', ['run', 'build:apple-vision-ocr'])
  run('npm', ['run', 'build:active-window-detector'])
  run('npm', ['run', 'build:rg-bundle'])
} else if (platform === 'win32') {
  run('npm', ['run', 'build:windows-ai-ocr-helper'])
}
