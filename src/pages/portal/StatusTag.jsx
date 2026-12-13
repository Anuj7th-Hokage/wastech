export default function StatusTag({ status }) {
  const completed = status === '1';
  return (
    <span className={`ops-status ${completed ? 'is-online' : 'is-attention'}`}>
      {completed ? 'Completed' : 'Pending'}
    </span>
  );
}
