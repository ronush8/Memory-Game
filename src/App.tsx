
import { useState, useEffect } from 'react'
import './App.css'
import Card from './Card'

function App() {
  // Create shuffled IDs from 1 to 8
  const shuffleArray = <T,>(array: T[]) => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const pokemonIds = Array.from({ length: 16 }, (_, i) => i + 1)

  const [baseCards, setBaseCards] = useState<any[]>([])
  const [cards, setCards] = useState<any[]>([])
  const [clickedIds, setClickedIds] = useState<number[]>([])
  const [highscore, setHighscore] = useState<number>(() => {
    const saved = localStorage.getItem('highscore')
    return saved ? parseInt(saved) : 0
  })
  
  const [showCongrats, setShowCongrats] = useState(false)

  // Fetch Pokemon images on mount
  useEffect(() => {
    const fetchPokemon = async () => {
      const newCards = await Promise.all(
        pokemonIds.map(async (pokemonId) => {
          const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`)
          const data = await response.json()
          return {
            id: pokemonId,
            content: data.sprites.other['official-artwork'].front_default,
            name: data.name,
          }
        })
      )
      setBaseCards(newCards)
      setCards(shuffleArray(newCards))
    }

    fetchPokemon()
  }, [])

  // Check if all visible cards have been clicked, if so reshuffle
  useEffect(() => {
    if (cards.length === 0) return

    const visibleCardIds = cards.slice(0, 8).map(card => card.id)
    const allClicked = visibleCardIds.every(id => clickedIds.includes(id))

    if (allClicked && clickedIds.length > 0) {
      // Show congratulations message
      setShowCongrats(true)
      setTimeout(() => {
        // Reshuffle the cards
        const newCards = shuffleArray(baseCards)
        setCards(newCards)
        setClickedIds([])
        
        setShowCongrats(false)
      }, 1500)
    }
  }, [clickedIds, cards, baseCards])
  
  const handleCardClick = (id: number) => {
    // Check if id is already in the array
    if (clickedIds.includes(id)) {
      // Update highscore if current score is higher
      const newScore = clickedIds.length
      if (newScore > highscore) {
        setHighscore(newScore)
        localStorage.setItem('highscore', newScore.toString())
      }
      // Reset the array if id is found
      setClickedIds([])
    } else {
      // Add id to the array if not found
      setClickedIds([...clickedIds, id])
    }
    const newCards = shuffleArray(baseCards)
    setCards(newCards)
  }

  return (
    <div className="app">
      <h2>Memory Game</h2>
      {showCongrats && (
        <div className="congrats">
          🎉 Level Complete! 🎉
        </div>
      )}
      <div className="grid">
        {cards.slice(0, 8).map((card, index) => (
          <Card
            key={index}
            id={card.id}
            content={card.content}
            onClick={handleCardClick}
          />
        ))}
      </div>
      <h2>Score: {clickedIds.length} <br/> Highscore: {highscore}</h2>
      
    </div>
  ) 
}

export default App
