export default function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg border-2 border-red-700/80 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800"
    >
      <span aria-hidden="true">!</span>
      <span>{message}</span>
    </p>
  );
}
