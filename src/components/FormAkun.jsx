import { useState } from "react";
import { panggilApi } from "../api";

const formKosong = { nama: "", email: "", password: "" };

function FormAkun({ onMasuk }) {
  const [mode, setMode] = useState("masuk");
  const [form, setForm] = useState(formKosong);
  const [pesan, setPesan] = useState(null);
  const [memproses, setMemproses] = useState(false);

  function ubahInput(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function gantiMode() {
    setMode(mode === "masuk" ? "daftar" : "masuk");
    setForm(formKosong);
    setPesan(null);
  }

  async function kirim(event) {
    event.preventDefault();
    setMemproses(true);
    setPesan(null);

    try {
      if (mode === "daftar") {
        await panggilApi("/auth/register", { method: "POST", body: form });
        setMode("masuk");
        setForm({ ...formKosong, email: form.email });
        setPesan({ jenis: "success", isi: "Akun berhasil dibuat, silakan masuk." });
      } else {
        const hasil = await panggilApi("/auth/login", {
          method: "POST",
          body: { email: form.email, password: form.password },
        });
        onMasuk(hasil.accessToken, hasil.user);
      }
    } catch (error) {
      setPesan({ jenis: "danger", isi: error.message });
    } finally {
      setMemproses(false);
    }
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <article className="col-sm-10 col-md-7 col-lg-5">
          <div className="card">
            <div className="card-body p-4">
              <p className="logo fw-bold fs-5 mb-4">TaskIn</p>
              <h1 className="h4 mb-3">{mode === "masuk" ? "Masuk" : "Daftar Akun"}</h1>

              {pesan && <p className={`alert alert-${pesan.jenis} py-2 small`}>{pesan.isi}</p>}

              <form onSubmit={kirim}>
                {mode === "daftar" && (
                  <div className="mb-3">
                    <label htmlFor="nama-akun" className="form-label">Nama</label>
                    <input id="nama-akun" name="nama" className="form-control" value={form.nama} onChange={ubahInput} required />
                  </div>
                )}
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={ubahInput} required />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input id="password" name="password" type="password" className="form-control" value={form.password} onChange={ubahInput} required />
                  {mode === "daftar" && <div className="form-text">Minimal 8 karakter</div>}
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={memproses}>
                  {mode === "masuk" ? "Masuk" : "Daftar"}
                </button>
              </form>

              <p className="small text-center mt-3 mb-0">
                {mode === "masuk" ? "Belum punya akun? " : "Sudah punya akun? "}
                <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={gantiMode}>
                  {mode === "masuk" ? "Daftar" : "Masuk"}
                </button>
              </p>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}

export default FormAkun;
