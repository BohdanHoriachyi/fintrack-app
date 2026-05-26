export default function AdviceCard({ advice }) {
  const { type, title, description, icon, premium, priority } = advice;

  return (
    <div className={`advice-card advice-card--${type} ${premium ? 'advice-card--premium' : ''}`}>
      <div className="advice-card__icon">{icon}</div>
      <div className="advice-card__content">
        <h3 className="advice-card__title">
          {title}
          {premium && <span className="advice-card__badge advice-card__badge--premium">Premium</span>}
          {priority === 'high' && !premium && (
            <span className="advice-card__badge advice-card__badge--high">Important</span>
          )}
        </h3>
        <p className="advice-card__description">{description}</p>
      </div>
    </div>
  );
}
