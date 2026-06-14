import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AnswerGrid from './index'

const ANSWERS = ['3h15', '3h30', '2h15', '4h15']

describe('AnswerGrid', () => {
  it('renders 4 answer cards', () => {
    render(<AnswerGrid answers={ANSWERS} onSelect={vi.fn()} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBe(4)
  })

  it('displays each answer as text', () => {
    render(<AnswerGrid answers={ANSWERS} onSelect={vi.fn()} />)
    ANSWERS.forEach((a) => expect(screen.getByText(a)).toBeTruthy())
  })

  it('calls onSelect with the tapped answer', () => {
    const onSelect = vi.fn()
    render(<AnswerGrid answers={ANSWERS} onSelect={onSelect} />)
    fireEvent.click(screen.getByText('3h15'))
    expect(onSelect).toHaveBeenCalledWith('3h15')
  })

  it('blocks subsequent taps after first selection', () => {
    const onSelect = vi.fn()
    render(<AnswerGrid answers={ANSWERS} onSelect={onSelect} />)
    fireEvent.click(screen.getByText('3h15'))
    fireEvent.click(screen.getByText('3h30'))
    fireEvent.click(screen.getByText('2h15'))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('does not call onSelect when disabled prop is true', () => {
    const onSelect = vi.fn()
    render(<AnswerGrid answers={ANSWERS} onSelect={onSelect} disabled />)
    fireEvent.click(screen.getByText('3h15'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('activates on Enter key press', () => {
    const onSelect = vi.fn()
    render(<AnswerGrid answers={ANSWERS} onSelect={onSelect} />)
    const btn = screen.getByText('3h15')
    fireEvent.keyDown(btn, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith('3h15')
  })

  it('activates on Space key press', () => {
    const onSelect = vi.fn()
    render(<AnswerGrid answers={ANSWERS} onSelect={onSelect} />)
    const btn = screen.getByText('3h15')
    fireEvent.keyDown(btn, { key: ' ' })
    expect(onSelect).toHaveBeenCalledWith('3h15')
  })
})
