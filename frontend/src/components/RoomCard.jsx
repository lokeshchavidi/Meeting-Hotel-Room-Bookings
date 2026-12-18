import { Link } from 'react-router-dom'
import { presentRoom } from '../data/roomPresentation'

export default function RoomCard({
  room,
  index,
  showManage,
  onEdit,
  onDelete,
  detailTo,
  bookTo,
}) {
  const view = presentRoom(room, index)
  const detailPath = detailTo || `/rooms/${room.id}`
  const bookPath = bookTo || `/login`

  return (
    <article className="room-card">
      <Link to={detailPath} className="room-card-media">
        <img src={view.image} alt={view.name} loading="lazy" />
        <span className="room-card-badge">{view.type}</span>
      </Link>

      <div className="room-card-body">
        <div className="room-card-top">
          <div>
            <h3>
              <Link to={detailPath}>{view.name}</Link>
            </h3>
            <p className="room-card-meta">
              Floor {view.floor} · {view.capacity} guests
            </p>
          </div>
          <div className="room-card-rating" title={`${view.reviews} reviews`}>
            <span aria-hidden="true">★</span> {view.rating}
          </div>
        </div>

        <ul className="room-card-amenities">
          {view.amenities.slice(0, 3).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="room-card-foot">
          <p className="room-card-price">
            <strong>${view.rate}</strong>
            <span>/ session</span>
          </p>
          <div className="room-card-actions">
            {showManage ? (
              <>
                <button type="button" className="btn ghost sm" onClick={() => onEdit?.(room)}>
                  Edit
                </button>
                <button type="button" className="btn ghost sm danger" onClick={() => onDelete?.(room)}>
                  Delete
                </button>
              </>
            ) : (
              <Link
                className="btn gold sm"
                to={bookPath}
                state={bookPath === '/login' ? { from: `/app/book?roomId=${room.id}` } : undefined}
              >
                Book
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
