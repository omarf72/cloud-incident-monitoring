

import { describe, expect, it } from 'vitest'

describe('Frontend testing environment', () => {
  it('supports browser DOM assertions', () => {
    const element = document.createElement('div')

    document.body.appendChild(element)

    expect(element).toBeInTheDocument()

    element.remove()
  })
})