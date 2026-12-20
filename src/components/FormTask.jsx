import { useState } from "react";

const DAFTAR_PRIORITAS = ["low", "medium", "high"];
const formKosong = { title: "", description: "", priority: "medium" };

// Form tambah task: judul, deskripsi, dan prioritas
function FormTask({ onSimpan }) {
  const [form, setForm] = useState(formKosong);
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);

  function ubahInput(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function simpan(event) {
    event.preventDefault();

    // Aturan yang sama dengan SuggestPriorityDto di backend
    if (form.title.trim().length < 3) {
      setPesan("Judul minimal 3 karakter.");
      return;
    }

    setMemproses(true);
    try {
      await onSimpan({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
      });
      setForm(formKosong);
      setPesan("");
    } catch (error) {
      setPesan(error.message);
    } finally {
      setMemproses(false);
    }
  }

  return (
    <article id="tambah-task" className="card">
      <div className="card-body">
        <h2 className="h5 mb-3">Tambah Task</h2>

        {pesan && <p className="alert alert-danger py-2 small">{pesan}</p>}

        <form onSubmit={simpan}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">Judul</label>
            <input
              id="title"
              name="title"
              className="form-control"
              value={form.title}
              onChange={ubahInput}
              maxLength={200}
              placeholder="Contoh: Bayar UKT semester ganjil"
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Deskripsi <span className="text-body-secondary fw-normal">(opsional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              className="form-control"
              rows={3}
              value={form.description}
              onChange={ubahInput}
              maxLength={500}
              placeholder="Contoh: Deadline besok jam 12 siang"
            />
            <div className="form-text">{form.description.length}/500 karakter</div>
          </div>

          <div className="mb-3">
            <label htmlFor="priority" className="form-label">Prioritas</label>
            <select
              id="priority"
              name="priority"
              className="form-select"
              value={form.priority}
              onChange={ubahInput}
            >
              {DAFTAR_PRIORITAS.map((prioritas) => (
                <option key={prioritas} value={prioritas}>{prioritas}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={memproses}>
            {memproses ? "Menyimpan..." : "Tambah Task"}
          </button>
        </form>
      </div>
    </article>
  );
}

export default FormTask;
