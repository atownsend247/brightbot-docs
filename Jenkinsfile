// Builds the docs hub and pushes it to the Proxmox LXC.
// Use this if your Jenkins agent can reach the LXC over SSH (same LAN, VPN or Tailscale).
// If it can't, use deploy/build-on-lxc instead: the container builds itself on a timer.
//
// Jenkins credentials needed (SSH Username with private key):
//   git-ssh        - read access to the project repos (a GitHub deploy key or machine user)
//   docs-lxc-ssh   - the private key whose public half is in /home/docs/.ssh/authorized_keys on the LXC
@Library('bb-jenkins-shared-lib') _

pipeline {
  agent any   // needs Node 20+, git, rsync, ssh on the agent

  triggers { cron('H/30 * * * *') }   // also triggered by project jobs, see README

  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
    timeout(time: 20, unit: 'MINUTES')
  }

  environment {
    PATH = "${env.HOME}/.nodenv/bin:${env.HOME}/.nodenv/shims:${env.HOME}/.local/bin:${env.PATH}"

    DOCS_HOST       = 'docs@192.168.71.33'      // change to your LXC's user@address
    DOCS_DEST       = '/var/www/docs-hub/'
    GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
  }

  stages {
    stage('Prereq') {
        steps {
            // npm 11.10+ is needed for min-release-age (.npmrc); Node 22 ships npm 10.
            setupNode(docker: true)
        }
    }
    stage('Install') {
      steps { sh 'npm ci --no-audit --no-fund' }
    }
    stage('Collect docs') {
      steps {
        sshagent(['git-ssh']) { sh 'npm run collect' }
      }
    }
    stage('Build') {
      steps { sh 'npm run build' }
    }
    stage('Deploy') {
      steps {
        sshagent(['docs-lxc-ssh']) {
          sh '''
            rsync -az --delete-after \
              -e "ssh -o StrictHostKeyChecking=accept-new" \
              build/ "$DOCS_HOST:$DOCS_DEST"
          '''
        }
      }
    }
  }
}
