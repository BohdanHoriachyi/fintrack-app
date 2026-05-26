export default function Loader({ inline = false }) {
  return (
    <div className={`loader ${inline ? 'loader--inline' : ''}`}>
      <div className="loader__spinner" />
    </div>
  );
}
