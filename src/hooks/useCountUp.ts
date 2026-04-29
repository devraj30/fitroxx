import { useState, useEffect } from 'react'

export function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!target) {
      setCount(0)
      return
    }
    
    const steps = 40
    const increment = target / steps
    const interval = duration / steps
    let current = 0
    
    const timer = setInterval(() => {
      current = Math.min(current + increment, target)
      setCount(Math.round(current))
      if (current >= target) clearInterval(timer)
    }, interval)
    
    return () => clearInterval(timer)
  }, [target, duration])

  return count
}
