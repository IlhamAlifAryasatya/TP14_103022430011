const WARNA_PRIORITAS = { high: "danger", medium: "warning", low: "secondary" };

function DaftarTask({ daftarTask, memuat, onUbahSelesai, onHapus }) {
  if (memuat) {
    return <p className="text-body-secondary">Memuat task...</p>;
  }

  if (daftarTask.length === 0) {
    return (
      <div className="card">
        <div className="card-body text-center text-body-secondary py-5">
          <p className="mb-0">Belum ada task. Tambahkan lewat form di samping.</p>
        </div>
      </div>
    );
  }

  return (
    <section id="daftar-task">
      <h2 className="h5 mb-3">Daftar Task ({daftarTask.length})</h2>

      <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
        {daftarTask.map((task) => (
          <li key={task.id} className="card">
            <div className="card-body d-flex align-items-start gap-3">
              <input
                type="checkbox"
                className="form-check-input mt-1 flex-shrink-0"
                checked={task.selesai}
                onChange={() => onUbahSelesai(task)}
                aria-label={`Tandai ${task.title} selesai`}
              />

              <div className="flex-grow-1">
                <p className={`mb-1 fw-medium ${task.selesai ? "text-decoration-line-through text-body-secondary" : ""}`}>
                  {task.title}
                </p>
                {task.description && (
                  <p className="mb-1 small text-body-secondary">{task.description}</p>
                )}
                <span className={`badge text-bg-${WARNA_PRIORITAS[task.priority]}`}>
                  {task.priority}
                </span>
                {task.reason && (
                  <span className="ms-2 small text-body-secondary fst-italic">{task.reason}</span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary flex-shrink-0"
                onClick={() => onHapus(task)}
              >
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default DaftarTask;
