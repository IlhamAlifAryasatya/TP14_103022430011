function Header({ namaPengguna, onKeluar }) {
  return (
    <header className="navbar bg-white border-bottom">
      <div className="container justify-content-end">
        <div className="d-flex align-items-center gap-2 small">
          <span className="text-body-secondary">{namaPengguna}</span>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onKeluar}>Keluar</button>
        </div>
      </div>
    </header>
  );
}

export default Header;
