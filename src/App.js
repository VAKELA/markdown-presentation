import { useState, useRef, useEffect, useCallback } from 'react'
import { marked } from 'marked'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

function App() {
  const [markdownContent, setMarkdownContent] = useState('')
  const [slides, setSlides] = useState([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [currentSubSlide, setCurrentSubSlide] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const fileInputRef = useRef(null)
  const appRef = useRef(null)

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files)
    const markdownFile = files.find(file =>
      file.type === 'text/markdown' || file.name.endsWith('.md')
    )
    const imageFiles = files.filter(file => file.type.startsWith('image/'))

    if (!markdownFile) {
      alert('Por favor selecciona al menos un archivo Markdown (.md)')
      return
    }

    setIsLoading(true)

    try {
      // Procesar imágenes a base64
      const imageMap = {}
      for (const imageFile of imageFiles) {
        const base64 = await convertToBase64(imageFile)
        imageMap[imageFile.name] = base64
      }

      // Leer y procesar markdown
      const markdownContent = await readFileAsText(markdownFile)

      // Reemplazar referencias de imágenes con URLs de datos
      let processedContent = markdownContent
      Object.entries(imageMap).forEach(([filename, base64]) => {
        // Reemplazar tanto referencias relativas como absolutas por nombre de archivo
        const regex1 = new RegExp(`!\\[[^\\]]*\\]\\([^)]*${filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)`, 'g')
        const regex2 = new RegExp(`!\\[[^\\]]*\\]\\(${filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)`, 'g')

        processedContent = processedContent.replace(regex1, `![${filename}](${base64})`)
        processedContent = processedContent.replace(regex2, `![${filename}](${base64})`)
      })

      setMarkdownContent(processedContent)
      parseMarkdownToSlides(processedContent, '##')
    } catch (error) {
      console.error('Error procesando archivos:', error)
      alert('Error al procesar los archivos. Inténtalo de nuevo.')
    } finally {
      setIsLoading(false)
    }
  }

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const readFileAsText = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  const parseMarkdownToSlides = (content, separator = '##') => {
    const lines = content.split('\n')
    const slides = []
    let currentSlide = null
    let currentSubSlideContent = []

    // Create regex patterns for main headers and subheaders
    const mainHeaderPattern = new RegExp(`^${separator} `)
    const mainTitlePattern = new RegExp(`^${separator} (.+)`)
    const subHeaderPattern = new RegExp(`^${separator}# `)
    const subTitlePattern = new RegExp(`^${separator}# (.+)`)

    lines.forEach((line, index) => {
      if (mainHeaderPattern.test(line)) {
        // Save previous slide if exists
        if (currentSlide) {
          // Add remaining content as last subslide if any
          if (currentSubSlideContent.length > 0) {
            currentSlide.subSlides.push(currentSubSlideContent.join('\n'))
          }
          slides.push(currentSlide)
        }

        // Start new main slide
        const match = line.match(mainTitlePattern)
        currentSlide = {
          title: match ? match[1].trim() : 'Sin título',
          subSlides: []
        }
        currentSubSlideContent = [line] // Include the header in the first subslide
      } else if (subHeaderPattern.test(line) && currentSlide) {
        // Save current subslide and start new one
        if (currentSubSlideContent.length > 0) {
          currentSlide.subSlides.push(currentSubSlideContent.join('\n'))
          currentSubSlideContent = []
        }
        currentSubSlideContent.push(line)
      } else if (currentSlide) {
        // Add content to current subslide
        currentSubSlideContent.push(line)
      }
    })

    // Add the last slide
    if (currentSlide) {
      if (currentSubSlideContent.length > 0) {
        currentSlide.subSlides.push(currentSubSlideContent.join('\n'))
      }
      slides.push(currentSlide)
    }

    // If no slides were created, create one with all content
    if (slides.length === 0) {
      slides.push({
        title: 'Presentación',
        subSlides: [content]
      })
    }

    // Ensure each slide has at least one subslide
    slides.forEach(slide => {
      if (slide.subSlides.length === 0) {
        slide.subSlides = [slide.title]
      }
    })

    setSlides(slides)
    setCurrentSlide(0)
    setCurrentSubSlide(0)
  }

  const renderSlide = (slideContent) => {
    return { __html: marked.parse(slideContent) }
  }

  const renderSlideWithImages = (slideContent) => {
    const html = marked.parse(slideContent)

    // Crear un elemento temporal para analizar el HTML
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html

    const images = tempDiv.querySelectorAll('img')
    const textElements = []

    // Separar imágenes del contenido de texto
    if (images.length > 0) {
      // Remover imágenes del contenido original
      images.forEach(img => img.remove())

      const textContent = tempDiv.innerHTML.trim()
      const imageElements = Array.from(images)

      return {
        hasImages: true,
        textContent: textContent || '<p>Contenido de texto</p>',
        images: imageElements.map(img => img.outerHTML)
      }
    }

    return {
      hasImages: false,
      textContent: html,
      images: []
    }
  }

  const nextSlide = useCallback(() => {
    if (currentSlide < slides.length - 1) {
      // Next main slide (horizontal navigation)
      setCurrentSlide(currentSlide + 1)
      setCurrentSubSlide(0)
    }
  }, [currentSlide, slides.length])

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      // Previous main slide (horizontal navigation)
      setCurrentSlide(currentSlide - 1)
      setCurrentSubSlide(0)
    }
  }, [currentSlide])

  const nextVertical = useCallback(() => {
    if (slides.length > 0 && currentSubSlide < slides[currentSlide].subSlides.length - 1) {
      setCurrentSubSlide(currentSubSlide + 1)
    }
  }, [currentSlide, currentSubSlide, slides])

  const prevVertical = useCallback(() => {
    if (currentSubSlide > 0) {
      setCurrentSubSlide(currentSubSlide - 1)
    }
  }, [currentSubSlide])

  // Calculate total subslides across all slides
  const getTotalSubSlides = useCallback(() => {
    return slides.reduce((total, slide) => total + slide.subSlides.length, 0)
  }, [slides])

  // Calculate current subslide index globally
  const getCurrentGlobalSubSlideIndex = useCallback(() => {
    let globalIndex = 0
    for (let i = 0; i < currentSlide; i++) {
      globalIndex += slides[i].subSlides.length
    }
    return globalIndex + currentSubSlide
  }, [slides, currentSlide, currentSubSlide])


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
        case 'ArrowUp':
          e.preventDefault()
          prevVertical()
          break
        case 'ArrowDown':
          e.preventDefault()
          nextVertical()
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
      case 'ArrowUp':
        e.preventDefault()
        prevVertical()
        break
      case 'ArrowDown':
        e.preventDefault()
        nextVertical()
        break
      case 'Escape':
        e.preventDefault()
        toggleFullscreen()
        break
      default:
        break
    }
  }, [isFullscreen, prevSlide, nextSlide, prevVertical, nextVertical, toggleFullscreen])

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

  // Reset subslide when slides change
  useEffect(() => {
    setCurrentSubSlide(0)
  }, [slides])

  return (
    <div className={`app ${isFullscreen ? 'fullscreen' : ''} ${isDarkMode ? 'dark-mode' : 'light-mode'}`} ref={appRef}>
      {/* Fixed buttons - visible only when not in fullscreen */}
      {!isFullscreen && (
        <>
          <motion.button
            className="theme-toggle-fixed"
            onClick={toggleDarkMode}
            title={`Cambiar a modo ${isDarkMode ? 'claro' : 'oscuro'}`}
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.95 }}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </motion.button>

          {/* Upload new file button - only show when there's content loaded */}
          {markdownContent && (
            <motion.button
              className="upload-new-fixed"
              onClick={() => {
                setMarkdownContent('')
                setSlides([])
                setCurrentSlide(0)
                setCurrentSubSlide(0)
                setIsDarkMode(false)
                if (fileInputRef.current) {
                  fileInputRef.current.value = ''
                }
              }}
              title="Cargar nuevo archivo"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🔄
            </motion.button>
          )}
        </>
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
                accept=".md,text/markdown,image/*"
                multiple
                style={{ display: 'none' }}
              />
              <button
                className="upload-button"
                onClick={() => fileInputRef.current.click()}
              >
                📁 Seleccionar archivos (Markdown + Imágenes)
              </button>
              <p className="upload-text">
                Elige un archivo .md y opcionalmente las imágenes que uses en tu presentación
              </p>
              <p className="demo-text">
                💡 Prueba con <code>guides/guia-cursor.md</code> y <code>guides/images/imagen.png</code>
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
                <div className="fullscreen-navigation-help">
                  <small>⬅️➡️ Slides • ⬆️⬇️ Subslides</small>
                </div>
                <div className="navigation-indicators">
                  <motion.span
                    className="slide-counter"
                    key={`${currentSlide}-${currentSubSlide}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    Slide {currentSlide + 1}/{slides.length}
                  </motion.span>
                </div>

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
                  className="control-button compact horizontal-nav"
                  title="Slide anterior (←)"
                  whileHover={{ scale: 1.1, x: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  ⬅️
                </motion.button>

                <motion.button
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  className="control-button compact horizontal-nav"
                  title="Siguiente slide (→)"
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

                {slides[currentSlide]?.subSlides.length > 1 && (
                  <>
                    <motion.button
                      onClick={prevVertical}
                      disabled={currentSubSlide === 0}
                      className="control-button compact vertical-nav"
                      title="Subslide anterior (↑)"
                      whileHover={{ scale: 1.1, y: -3 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      ⬆️
                    </motion.button>

                    <motion.button
                      onClick={nextVertical}
                      disabled={currentSubSlide === slides[currentSlide].subSlides.length - 1}
                      className="control-button compact vertical-nav"
                      title="Siguiente subslide (↓)"
                      whileHover={{ scale: 1.1, y: 3 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      ⬇️
                    </motion.button>
                  </>
                )}
              </motion.div>
            </motion.div>

            {!isFullscreen && (
              <div className="presentation-controls minimal">
                <div className="navigation-help">
                  <small>⬅️➡️ Navegar entre slides • ⬆️⬇️ Usar en modo presentación</small>
                </div>
                <div className="minimal-controls">
                  <motion.button
                    onClick={prevSlide}
                    disabled={currentSlide === 0}
                    className="control-button horizontal-nav"
                    title="Slide anterior (←)"
                    whileHover={{ scale: 1.02, x: -3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ⬅️ Anterior
                  </motion.button>
                  <div className="navigation-indicators">
                    <span className="slide-counter">
                      Slide {currentSlide + 1}/{slides.length}
                    </span>
                  </div>
                  <motion.button
                    onClick={nextSlide}
                    disabled={currentSlide === slides.length - 1}
                    className="control-button horizontal-nav"
                    title="Siguiente slide (→)"
                    whileHover={{ scale: 1.02, x: 3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Siguiente ➡️
                  </motion.button>

                  {/* {slides[currentSlide]?.subSlides.length > 1 && (
                    <div className="vertical-navigation">
                      <motion.button
                        onClick={prevVertical}
                        disabled={currentSubSlide === 0}
                        className="control-button vertical-nav"
                        title="Subslide anterior (↑)"
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        ⬆️ Sub anterior
                      </motion.button>
                      <motion.button
                        onClick={nextVertical}
                        disabled={currentSubSlide === slides[currentSlide]?.subSlides.length - 1}
                        className="control-button vertical-nav"
                        title="Siguiente subslide (↓)"
                        whileHover={{ scale: 1.02, y: 2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Sub siguiente ⬇️
                      </motion.button>
                    </div>
                  )} */}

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
                    >
                      {!isFullscreen ? (
                        <div dangerouslySetInnerHTML={renderSlide(slides[currentSlide].subSlides.join('\n'))} />
                      ) : (
                        (() => {
                          const slideData = renderSlideWithImages(slides[currentSlide].subSlides[currentSubSlide])
                          return slideData.hasImages ? (
                            <div className="slide-content-with-images">
                              <div
                                className="slide-text-content"
                                dangerouslySetInnerHTML={{ __html: slideData.textContent }}
                              />
                              <div className="slide-images-content">
                                {slideData.images.map((imageHtml, index) => (
                                  <div
                                    key={index}
                                    className="slide-image-container"
                                    dangerouslySetInnerHTML={{ __html: imageHtml }}
                                  />
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div dangerouslySetInnerHTML={{ __html: slideData.textContent }} />
                          )
                        })()
                      )}
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Subslide dots indicator - only show in fullscreen when there are multiple subslides */}
              {isFullscreen && slides[currentSlide]?.subSlides.length > 1 && (
                <div className="subslide-dots-indicator">
                  {slides[currentSlide].subSlides.map((_, index) => (
                    <motion.button
                      key={index}
                      className={`subslide-dot ${index === currentSubSlide ? 'active' : ''}`}
                      onClick={() => setCurrentSubSlide(index)}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
