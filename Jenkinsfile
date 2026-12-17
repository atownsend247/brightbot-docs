// Builds the docs hub and pushes it to the Proxmox LXC.
// Use this if your Jenkins agent can reach the LXC over SSH (same LAN, VPN or Tailscale).
// If it can't, use deploy/build-on-lxc instead: the container builds itself on a timer.
//
// Jenkins credentials needed:
//   github-checkout - (Username with password) GitHub PAT with read access to the project repos
//   ghost-url, ghost-admin-key - (Secret text) used by syncBlog() to publish blog/ to Ghost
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

        DOCS_HOST       = 'root@192.168.71.33'      // change to your LXC's user@address
        DOCS_DEST       = '/var/www/docs-hub/'
        GIT_SSH_COMMAND = 'ssh -o StrictHostKeyChecking=accept-new'
    }

    stages {
        stage('Prereq') {
            steps {
                setupNode(docker: true)
            }
        }
        stage('Install') {
            steps { sh 'npm ci --no-audit --no-fund' }
        }
        stage('Collect docs') {
            steps {
                withCredentials(
                    [
                        usernamePassword(
                            credentialsId: 'github-checkout',
                            usernameVariable: 'GIT_USER',
                            passwordVariable: 'GIT_TOKEN'
                        )
                    ]
                ) {
                    sh '''
                        export GIT_CONFIG_COUNT=1
                        export GIT_CONFIG_KEY_0=credential.helper
                        export GIT_CONFIG_VALUE_0='!f() { echo username=$GIT_USER; echo password=$GIT_TOKEN; }; f'

                        npm run collect
                    '''
                }
            }
        }
        stage('Build') {
            steps { 
                sh 'npm run build'
            }
        }
        stage('Deploy') {
            steps {
                sh '''
                    rsync -az --delete-after \
                    -e "ssh -o StrictHostKeyChecking=accept-new" \
                    build/ "$DOCS_HOST:$DOCS_DEST"
                '''
            }
        }
        // Publishes blog/*.md to Ghost (settings in blog/blog.toml). Idempotent, so it's fine on every
        // build, including the 30-minute cron. Soft-fails (UNSTABLE) so a Ghost problem can't block the
        // docs site. Needs uvx on the agent and the global ghost-url / ghost-admin-key credentials.
        stage('Sync blog') {
            steps { syncBlog() }
        }
    }
}
