import { describe, expect, it } from '@jest/globals'
import { render, screen } from '@testing-library/react'

import { CashDifferenceBar } from './CashDifferenceBar'

describe('CashDifferenceBar', () => {
  it('dice «por calcular» mientras el monto no es válido', () => {
    render(<CashDifferenceBar difference={null} />)

    expect(screen.getByText('por calcular')).toBeInTheDocument()
  })

  it('marca en rojo cuando falta dinero', () => {
    render(<CashDifferenceBar difference={-400} />)

    expect(screen.getByText('Faltan S/ 4.00')).toHaveClass('text-destructive')
  })

  it('anuncia la diferencia cuando hay monto', () => {
    render(<CashDifferenceBar difference={0} />)

    expect(screen.getByTestId('cash-difference')).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByTestId('cash-difference')).toHaveTextContent('Diferencia')
    expect(screen.queryByText('por calcular')).not.toBeInTheDocument()
  })
})
