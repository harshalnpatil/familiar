const { spawn } = require('node:child_process')

const children = []

const spawnChild = (command, args) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })
  children.push(child)
  child.on('exit', (code) => {
    if (code && code !== 0) {
      process.exitCode = code
    }
  })
  return child
}

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill()
    }
  }
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

spawnChild('npx', ['tailwindcss', '-i', './src/dashboard/input.css', '-o', './src/dashboard/styles.css', '--watch'])
const electron = spawnChild('npx', ['electron', '.'])

electron.on('exit', () => {
  shutdown()
})
