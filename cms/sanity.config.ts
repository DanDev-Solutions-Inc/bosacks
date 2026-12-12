import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemas'

export default defineConfig({
  name: 'default',
  title: 'Bosacks',

  projectId: 'fcyjcwi3',
  dataset: 'production',

  plugins: [structureTool(), visionTool()],

  schema: {
    types: schemaTypes,
    templates: (prev) => {
      return prev.filter((p) => !['', 'homePage'].includes(p.id))
    },
  },
})
