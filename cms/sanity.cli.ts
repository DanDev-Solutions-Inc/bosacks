import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  studioHost: 'bosacks',
  deployment: {
    appId: 'b9af64d5fbe5cebc25aea0d9',
  },
  api: {
    projectId: 'fcyjcwi3',
    dataset: 'production'
  }
})
