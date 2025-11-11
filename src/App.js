import { useState, useRef, useEffect, useCallback } from 'react'
import { marked } from 'marked'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

function App() {
  const [markdownContent, setMarkdownContent] = useState('')
  const [slides, setSlides] = useState([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const fileInputRef = useRef(null)
  const appRef = useRef(null)

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && (file.type === 'text/markdown' || file.name.endsWith('.md'))) {
      setIsLoading(true)
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target.result
        setMarkdownContent(content)
        parseMarkdownToSlides(content, '##') // Siempre usar H2 por defecto al cargar
        setIsLoading(false)
      }
      reader.readAsText(file)
    }
  }

  const parseMarkdownToSlides = (content, separator = '##') => {
    // Split content by selected header type
    const lines = content.split('\n')
    const slideContent = []
    let currentSlideContent = []
    let slideTitle = ''

    // Create regex pattern based on separator type
    const headerPattern = new RegExp(`^${separator} `)
    const titlePattern = new RegExp(`^${separator} (.+)`)

    lines.forEach((line, index) => {
      if (headerPattern.test(line)) {
        // New slide for selected header type
        if (currentSlideContent.length > 0) {
          slideContent.push({
            title: slideTitle || 'Diapositiva',
            content: currentSlideContent.join('\n')
          })
          currentSlideContent = []
        }
        // Extract title from header
        const match = line.match(titlePattern)
        slideTitle = match ? match[1].trim() : 'Sin título'
        currentSlideContent.push(line)
      } else {
        currentSlideContent.push(line)
      }
    })

    // Add the last slide
    if (currentSlideContent.length > 0) {
      slideContent.push({
        title: slideTitle || 'Diapositiva',
        content: currentSlideContent.join('\n')
      })
    }

    // If no slides were created, create one with all content
    if (slideContent.length === 0) {
      slideContent.push({
        title: 'Presentación',
        content: content
      })
    }

    setSlides(slideContent)
    setCurrentSlide(0)
  }

  const renderSlide = (slideContent) => {
    return { __html: marked.parse(slideContent) }
  }

  const nextSlide = useCallback(() => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    }
  }, [currentSlide, slides.length])

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1)
    }
  }, [currentSlide])


  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      if (appRef.current.requestFullscreen) {
        appRef.current.requestFullscreen()
      } else if (appRef.current.webkitRequestFullscreen) {
        appRef.current.webkitRequestFullscreen()
      } else if (appRef.current.msRequestFullscreen) {
        appRef.current.msRequestFullscreen()
      }
      setIsFullscreen(true)
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen()
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen()
      }
      setIsFullscreen(false)
    }
  }, [isFullscreen])

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
  }

  const handleKeyDown = useCallback((e) => {
    // Controles para modo normal
    if (!isFullscreen) {
      switch (e.key) {
        case 'Enter':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'ArrowLeft':
          e.preventDefault()
          prevSlide()
          break
        case 'ArrowRight':
        case ' ': // Espacio
          e.preventDefault()
          nextSlide()
          break
        default:
          break
      }
      return
    }

    // Controles para modo fullscreen
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault()
        prevSlide()
        break
      case 'ArrowRight':
      case ' ': // Espacio
        e.preventDefault()
        nextSlide()
        break
      case 'Escape':
        e.preventDefault()
        toggleFullscreen()
        break
      default:
        break
    }
  }, [isFullscreen, prevSlide, nextSlide, toggleFullscreen])

  // Listen for fullscreen changes and mouse events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement || !!document.webkitFullscreenElement || !!document.msFullscreenElement)
    }

    const handleMouseMove = (e) => {
      if (isFullscreen && e.clientY < 100) {
        setShowControls(true)
      } else if (isFullscreen) {
        setShowControls(false)
      }
    }

    const handleMouseLeave = () => {
      if (isFullscreen) {
        setShowControls(false)
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('msfullscreenchange', handleFullscreenChange)
    document.addEventListener('keydown', handleKeyDown)

    // Solo agregar mouse events cuando esté en fullscreen
    if (isFullscreen) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseleave', handleMouseLeave)
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('msfullscreenchange', handleFullscreenChange)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [isFullscreen, handleKeyDown])

  return (
    <div className={`app ${isFullscreen ? 'fullscreen' : ''} ${isDarkMode ? 'dark-mode' : 'light-mode'}`} ref={appRef}>
      {/* Theme toggle button - visible only when not in fullscreen */}
      {!isFullscreen && (
        <motion.button
          className="theme-toggle-fixed"
          onClick={toggleDarkMode}
          title={`Cambiar a modo ${isDarkMode ? 'claro' : 'oscuro'}`}
          whileHover={{ scale: 1.1, rotate: 15 }}
          whileTap={{ scale: 0.95 }}
        >
          {isDarkMode ? '☀️' : '🌙'}
        </motion.button>
      )}

      {!isFullscreen && (
        <header className="app-header">
          <h1>Markdown to Presentation</h1>
          <p>Convierte tus archivos Markdown en presentaciones interactivas</p>
        </header>
      )}

      <main className="app-main">
        {isLoading ? (
          <div className="loading-section">
            <div className="loading-spinner"></div>
            <p>Procesando archivo...</p>
          </div>
        ) : !markdownContent ? (
          <div className="upload-section">
            <div className="upload-area">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".md,text/markdown"
                style={{ display: 'none' }}
              />
              <button
                className="upload-button"
                onClick={() => fileInputRef.current.click()}
              >
                📁 Seleccionar archivo Markdown
              </button>
              <p className="upload-text">
                Elige un archivo .md para convertirlo en presentación
              </p>
              <p className="demo-text">
                💡 Prueba con <code>demo.md</code> para ver un ejemplo
              </p>
            </div>
          </div>
        ) : (
          <div className="presentation-section">
            <motion.div
              className={`fullscreen-controls-bar ${showControls ? 'show' : ''}`}
              initial={{ opacity: 0, y: -100 }}
              animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : -100 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <motion.div
                className="compact-controls"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <motion.span
                  className="slide-counter"
                  key={currentSlide}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {currentSlide + 1} / {slides.length}
                </motion.span>

                <motion.button
                  onClick={toggleDarkMode}
                  className="theme-button compact"
                  title={`Modo ${isDarkMode ? 'claro' : 'oscuro'}`}
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isDarkMode ? '☀️' : '🌙'}
                </motion.button>

                <motion.button
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="control-button compact"
                  whileHover={{ scale: 1.1, x: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  ⬅️
                </motion.button>

                <motion.button
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  className="control-button compact"
                  whileHover={{ scale: 1.1, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  ➡️
                </motion.button>

                <motion.button
                  onClick={toggleFullscreen}
                  className="fullscreen-button compact"
                  title="Salir de pantalla completa"
                  whileHover={{ scale: 1.1, rotate: -15 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🗗
                </motion.button>
              </motion.div>
            </motion.div>

            {!isFullscreen && (
              <div className="presentation-controls minimal">
                <div className="minimal-controls">
                  <motion.button
                    onClick={prevSlide}
                    disabled={currentSlide === 0}
                    className="control-button"
                    whileHover={{ scale: 1.02, x: -3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ⬅️ Anterior
                  </motion.button>
                  <span className="slide-counter">
                    {currentSlide + 1} / {slides.length}
                  </span>
                  <motion.button
                    onClick={nextSlide}
                    disabled={currentSlide === slides.length - 1}
                    className="control-button"
                    whileHover={{ scale: 1.02, x: 3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Siguiente ➡️
                  </motion.button>

                  <motion.button
                    onClick={toggleFullscreen}
                    className="fullscreen-button minimal"
                    title="Modo presentación"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    ⛶ Presentación
                  </motion.button>
                </div>
              </div>
            )}

            <div className="presentation-container">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 300, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -300, scale: 0.95 }}
                  transition={{
                    duration: 0.3,
                    ease: [0.25, 0.46, 0.45, 0.94],
                    scale: { duration: 0.2 }
                  }}
                  className="slide-wrapper"
                >
                  {slides.length > 0 && (
                    <motion.div
                      className="slide-header"
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1, duration: 0.25 }}
                    >
                      <h2>{slides[currentSlide].title}</h2>
                    </motion.div>
                  )}
                  {slides.length > 0 && (
                    <motion.div
                      className="slide-content"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                      dangerouslySetInnerHTML={renderSlide(slides[currentSlide].content)}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.button
              className="reset-button"
              onClick={() => {
                setMarkdownContent('')
                setSlides([])
                setCurrentSlide(0)
                setIsDarkMode(false)
                if (isFullscreen) {
                  toggleFullscreen()
                }
                if (fileInputRef.current) {
                  fileInputRef.current.value = ''
                }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              🔄 Cargar nuevo archivo
            </motion.button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
