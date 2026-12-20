import { useCallback, useEffect, useState } from "react";
import { panggilApi } from "./api";
import Header from "./components/Header";
import FormAkun from "./components/FormAkun";
import FormTask from "./components/FormTask";
import DaftarTask from "./components/DaftarTask";

function ambilDariStorage(kunci) {
  const isi = localStorage.getItem(kunci);
  return isi ? JSON.parse(isi) : null;
}

function App() {
  // Token JWT dari login disimpan di localStorage supaya tetap masuk setelah halaman dimuat ulang
  const [token, setToken] = useState(() => ambilDariStorage("taskin-token"));
  const [pengguna, setPengguna] = useState(() => ambilDariStorage("taskin-pengguna"));
  const [daftarTask, setDaftarTask] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  function masuk(tokenBaru, penggunaBaru) {
    localStorage.setItem("taskin-token", JSON.stringify(tokenBaru));
    localStorage.setItem("taskin-pengguna", JSON.stringify(penggunaBaru));
    setToken(tokenBaru);
    setPengguna(penggunaBaru);
  }

  const keluar = useCallback(() => {
    localStorage.removeItem("taskin-token");
    localStorage.removeItem("taskin-pengguna");
    setToken(null);
    setPengguna(null);
    setDaftarTask([]);
  }, []);

  // Memanggil endpoint privat. Kalau server menjawab 401 (token kedaluwarsa), pengguna dikeluarkan
  const panggilApiPrivat = useCallback(
    async (jalur, pilihan = {}) => {
      try {
        return await panggilApi(jalur, { ...pilihan, token });
      } catch (error) {
        if (error.status === 401) {
          keluar();
        }
        throw error;
      }
    },
    [token, keluar]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    async function ambilTask() {
      setMemuat(true);
      try {
        setDaftarTask(await panggilApiPrivat("/task"));
        setPesanError("");
      } catch (error) {
        setPesanError(error.message);
      } finally {
        setMemuat(false);
      }
    }

    ambilTask();
  }, [token, panggilApiPrivat]);

  async function simpanTask(data) {
    const hasil = await panggilApiPrivat("/task", { method: "POST", body: data });
    setDaftarTask([hasil, ...daftarTask]);
  }

  async function ubahSelesai(task) {
    try {
      const hasil = await panggilApiPrivat(`/task/${task.id}`, {
        method: "PATCH",
        body: { selesai: !task.selesai },
      });
      setDaftarTask(daftarTask.map((item) => (item.id === hasil.id ? hasil : item)));
    } catch (error) {
      setPesanError(error.message);
    }
  }

  async function hapusTask(task) {
    if (!window.confirm(`Hapus task "${task.title}"?`)) {
      return;
    }
    try {
      await panggilApiPrivat(`/task/${task.id}`, { method: "DELETE" });
      setDaftarTask(daftarTask.filter((item) => item.id !== task.id));
    } catch (error) {
      setPesanError(error.message);
    }
  }

  if (!token) {
    return <FormAkun onMasuk={masuk} />;
  }

  return (
    <>
      <Header namaPengguna={pengguna?.nama} onKeluar={keluar} />

      <main className="container py-4">
        {pesanError && <p className="alert alert-danger">{pesanError}</p>}

        <div className="row g-4">
          <div className="col-lg-4">
            <FormTask onSimpan={simpanTask} />
          </div>
          <div className="col-lg-8">
            <DaftarTask
              daftarTask={daftarTask}
              memuat={memuat}
              onUbahSelesai={ubahSelesai}
              onHapus={hapusTask}
            />
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
