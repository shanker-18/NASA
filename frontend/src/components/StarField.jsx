import { useEffect, useRef } from 'react'

const StarField = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const stars = []
    const numStars = 200

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()

    // Create stars
    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.8 + 0.2,
        twinkle: Math.random() * 0.02 + 0.01
      })
    }

    let animationId
    let frame = 0

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Draw stars
      stars.forEach((star) => {
        // Update position
        star.y += star.speed
        if (star.y > canvas.height) {
          star.y = -5
          star.x = Math.random() * canvas.width
        }

        // Twinkling effect
        star.opacity += Math.sin(frame * star.twinkle) * 0.01

        // Draw star
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        
        // Create gradient for glow effect
        const gradient = ctx.createRadialGradient(
          star.x, star.y, 0,
          star.x, star.y, star.size * 2
        )
        
        const colors = [
          `rgba(255, 255, 255, ${star.opacity})`,
          `rgba(59, 130, 246, ${star.opacity * 0.8})`,
          `rgba(6, 182, 212, ${star.opacity * 0.6})`,
          `rgba(236, 72, 153, ${star.opacity * 0.4})`
        ]
        
        const color = colors[Math.floor(Math.random() * colors.length)]
        
        gradient.addColorStop(0, color)
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
        
        ctx.fillStyle = gradient
        ctx.fill()
      })

      frame++
      animationId = requestAnimationFrame(animate)
    }

    animate()

    // Handle window resize
    const handleResize = () => {
      resizeCanvas()
      // Reposition stars within new bounds
      stars.forEach(star => {
        if (star.x > canvas.width) star.x = Math.random() * canvas.width
        if (star.y > canvas.height) star.y = Math.random() * canvas.height
      })
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  )
}

export default StarField