interface CardProps {
  id: number
  content: string
  isFlipped?: boolean
  isMatched?: boolean
  onClick: (id: number) => void
}

export default function Card({ id, content, onClick }: CardProps) {
  return (
    <button
      className="card"
      onClick={() => {
        onClick(id)
      }}
    >
      <img src={content} alt="pokemon" className="card-image" />
    </button>
  )
}
