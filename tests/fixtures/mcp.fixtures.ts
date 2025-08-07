import type { McpResponse } from '../../src/types'

export const mockSuccessResponse: McpResponse = {
  content: [
    {
      type: 'text',
      text: '**Success**\n\nOperation completed successfully',
    },
  ],
}

export const mockErrorResponse: McpResponse = {
  content: [
    {
      type: 'text',
      text: '**Error**\n\nSomething went wrong',
      isError: true,
    },
  ],
}
