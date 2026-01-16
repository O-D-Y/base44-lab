"use client"

import React, { useState, useRef, useCallback } from 'react'
import { Button } from "@/components/ui/button"
import { RotateCcw } from 'lucide-react'

export default function CoinFlipper() {
  const [isFlipping, setIsFlipping] = useState(false)
  const [result, setResult] = useState<'heads' | 'tails' | null>(null)
  const [headsCount, setHeadsCount] = useState(0)
  const [tailsCount, setTailsCount] = useState(0)
  const [showResult, setShowResult] = useState(false)
  
  // Coin state for rendering
  const [coinState, setCoinState] = useState({
    y: 0,           // Vertical position (0 = resting, negative = up in air)
    rotationX: 0,   // The main flip rotation
    rotationY: 0,   // Slight wobble
    rotationZ: 0,   // Slight tilt
    scale: 1
  })
  
  const animationRef = useRef<number | null>(null)
  
  const flipCoin = useCallback(() => {
    if (isFlipping) return
    
    setIsFlipping(true)
    setShowResult(false)
    setResult(null)
    
    // Physics parameters
    const initialVelocity = -18 - Math.random() * 8  // Upward velocity (negative = up)
    const gravity = 0.6
    const flipSpeed = 15 + Math.random() * 10        // Degrees per frame
    const wobbleX = (Math.random() - 0.5) * 2        // Slight X wobble
    const wobbleZ = (Math.random() - 0.5) * 3        // Slight Z tilt
    
    // Determine result based on number of rotations (like a real coin)
    // More rotations = more randomness, slight bias toward starting position
    const totalRotations = 3 + Math.floor(Math.random() * 4) // 3-6 full rotations
    const extraDegrees = Math.random() * 180
    const finalRotation = totalRotations * 360 + extraDegrees
    
    // Determine if it lands on heads or tails based on final rotation
    const normalizedFinal = finalRotation % 360
    const landsOnHeads = normalizedFinal < 90 || normalizedFinal > 270
    
    let velocity = initialVelocity
    let position = 0
    let rotation = 0
    let phase: 'rising' | 'falling' | 'bouncing' | 'settling' | 'done' = 'rising'
    let bounceCount = 0
    let settleProgress = 0
    
    const animate = () => {
      switch (phase) {
        case 'rising':
        case 'falling':
          // Apply gravity
          velocity += gravity
          position += velocity
          
          // Rotate while in air
          const airProgress = Math.min(1, Math.abs(position) / 200)
          rotation += flipSpeed * (1 - airProgress * 0.3) // Slow down slightly as it falls
          
          // Check if coin has landed
          if (position >= 0 && velocity > 0) {
            position = 0
            velocity = -velocity * 0.3 // Bounce with energy loss
            bounceCount++
            
            if (bounceCount >= 2 || Math.abs(velocity) < 2) {
              phase = 'settling'
              // Snap rotation to nearest result
              const currentNormalized = rotation % 360
              const targetRotation = landsOnHeads 
                ? Math.round(rotation / 360) * 360 
                : Math.round((rotation - 180) / 360) * 360 + 180
              rotation = targetRotation
            } else {
              phase = 'bouncing'
            }
          } else if (velocity > 0) {
            phase = 'falling'
          }
          break
          
        case 'bouncing':
          velocity += gravity
          position += velocity
          rotation += flipSpeed * 0.3 // Slower rotation during bounce
          
          if (position >= 0) {
            position = 0
            velocity = -velocity * 0.2
            bounceCount++
            
            if (bounceCount >= 3 || Math.abs(velocity) < 1) {
              phase = 'settling'
              const targetRotation = landsOnHeads 
                ? Math.round(rotation / 360) * 360 
                : Math.round((rotation - 180) / 360) * 360 + 180
              rotation = targetRotation
            }
          }
          break
          
        case 'settling':
          settleProgress += 0.1
          if (settleProgress >= 1) {
            phase = 'done'
          }
          break
          
        case 'done':
          if (animationRef.current) {
            cancelAnimationFrame(animationRef.current)
            animationRef.current = null
          }
          
          const outcome = landsOnHeads ? 'heads' : 'tails'
          setResult(outcome)
          if (outcome === 'heads') {
            setHeadsCount(prev => prev + 1)
          } else {
            setTailsCount(prev => prev + 1)
          }
          setShowResult(true)
          setIsFlipping(false)
          return
      }
      
      // Update visual state
      setCoinState({
        y: position,
        rotationX: rotation,
        rotationY: wobbleX * Math.sin(rotation * 0.1) * (phase === 'rising' || phase === 'falling' ? 1 : 0),
        rotationZ: wobbleZ * Math.cos(rotation * 0.1) * (phase === 'rising' || phase === 'falling' ? 1 : 0),
        scale: 1 + Math.abs(position) * 0.001 // Slight scale for depth
      })
      
      animationRef.current = requestAnimationFrame(animate)
    }
    
    animationRef.current = requestAnimationFrame(animate)
  }, [isFlipping])
  
  const resetStats = () => {
    if (isFlipping) return
    setHeadsCount(0)
    setTailsCount(0)
    setResult(null)
    setShowResult(false)
    setCoinState({ y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1 })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur border-b border-slate-700 p-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-white">Coin Flipper</h1>
          <p className="text-slate-400 mt-2">Click the coin to flip</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div 
          className="relative cursor-pointer"
          onClick={flipCoin}
          style={{ perspective: '1000px' }}
        >
          {/* Coin Container */}
          <div
            className="relative w-48 h-48 transition-transform"
            style={{
              transform: `
                translateY(${coinState.y}px) 
                scale(${coinState.scale})
              `,
              transformStyle: 'preserve-3d'
            }}
          >
            {/* Coin */}
            <div
              className="w-full h-full"
              style={{
                transformStyle: 'preserve-3d',
                transform: `
                  rotateX(${coinState.rotationX}deg) 
                  rotateY(${coinState.rotationY}deg) 
                  rotateZ(${coinState.rotationZ}deg)
                `
              }}
            >
              {/* Heads Side */}
              <div
                className="absolute inset-0 rounded-full flex items-center justify-center"
                style={{
                  backfaceVisibility: 'hidden',
                  background: 'linear-gradient(145deg, #fcd34d, #f59e0b, #d97706)',
                  boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.5), inset 0 -2px 10px rgba(0,0,0,0.3), 0 4px 20px rgba(0,0,0,0.4)',
                  border: '4px solid #b45309'
                }}
              >
                <div className="text-center">
                  <div className="text-5xl mb-1">👤</div>
                  <div className="text-amber-900 font-bold text-lg tracking-wider">HEADS</div>
                </div>
              </div>

              {/* Tails Side */}
              <div
                className="absolute inset-0 rounded-full flex items-center justify-center"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateX(180deg)',
                  background: 'linear-gradient(145deg, #e2e8f0, #94a3b8, #64748b)',
                  boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.5), inset 0 -2px 10px rgba(0,0,0,0.3), 0 4px 20px rgba(0,0,0,0.4)',
                  border: '4px solid #475569'
                }}
              >
                <div className="text-center">
                  <div className="text-5xl mb-1">🏛️</div>
                  <div className="text-slate-800 font-bold text-lg tracking-wider">TAILS</div>
                </div>
              </div>

              {/* Edge */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  transform: 'translateZ(-4px)',
                  background: 'linear-gradient(90deg, #92400e, #d97706, #92400e)',
                  boxShadow: '0 0 10px rgba(0,0,0,0.5)'
                }}
              />
            </div>
          </div>

          {/* Shadow */}
          <div 
            className="absolute left-1/2 -translate-x-1/2 w-32 h-4 bg-black/30 rounded-full blur-md"
            style={{
              bottom: '-20px',
              transform: `translateX(-50%) scale(${1 + coinState.y * -0.005})`,
              opacity: Math.max(0.1, 0.5 + coinState.y * 0.002)
            }}
          />
        </div>
      </div>

      {/* Result Display */}
      {showResult && result && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-10 animate-in fade-in zoom-in duration-300">
          <div className={`text-6xl font-bold px-8 py-4 rounded-2xl ${
            result === 'heads' 
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' 
              : 'bg-slate-500/20 text-slate-300 border border-slate-500/50'
          }`}>
            {result.toUpperCase()}!
          </div>
        </div>
      )}

      {/* Stats Footer */}
      <div className="bg-slate-800/50 backdrop-blur border-t border-slate-700 p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-amber-400">{headsCount}</div>
              <div className="text-slate-400 text-sm">Heads</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-400">{tailsCount}</div>
              <div className="text-slate-400 text-sm">Tails</div>
            </div>
            {(headsCount + tailsCount > 0) && (
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {((headsCount / (headsCount + tailsCount)) * 100).toFixed(0)}% / {((tailsCount / (headsCount + tailsCount)) * 100).toFixed(0)}%
                </div>
                <div className="text-slate-400 text-sm">Distribution</div>
              </div>
            )}
          </div>
          <Button
            onClick={resetStats}
            disabled={isFlipping}
            variant="outline"
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  )
}