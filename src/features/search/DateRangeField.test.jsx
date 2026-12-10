import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import { DateRangeField } from './DateRangeField'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key, i18n: { language: 'en', dir: () => 'ltr' } }),
}))
vi.mock('@/hooks/useMediaQuery', () => ({ useMediaQuery: () => false }))

// A parent that keeps dates only when the range is complete, like the hotel page (dates live in the URL).
function UrlLikeParent({ onChange }) {
  return <DateRangeField id="dates" value={{ checkIn: '', checkOut: '' }} onChange={onChange} />
}

describe('DateRangeField', () => {
  it('keeps the check-in until the check-out is picked, then reports the full range once', () => {
    const onChange = vi.fn()
    render(<UrlLikeParent onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'search.datesPlaceholder' }))
    const days = document.querySelectorAll('.rdp-day_button:not([disabled])')
    fireEvent.click(days[2])
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByText('search.pickCheckOut')).toBeInTheDocument()
    fireEvent.click(days[5])
    expect(onChange).toHaveBeenCalledTimes(1)
    const { checkIn, checkOut } = onChange.mock.calls[0][0]
    expect(checkIn < checkOut).toBe(true)
  })
})
