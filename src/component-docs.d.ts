declare module 'virtual:component-docs' {
  import type { ComponentMeta } from '#/docs'

  export const componentDocs: Record<string, ComponentMeta | undefined>
}
