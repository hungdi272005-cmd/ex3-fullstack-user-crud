const { useEffect, useRef, useState } = React;

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function apiRequest(path, options = {}) {
  let response;
  try {
    const apiBaseUrl = (window.APP_CONFIG?.API_BASE_URL || '').replace(/\/$/, '');
    response = await fetch(`${apiBaseUrl}${path}`, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(0, 'Không thể kết nối API. Hãy kiểm tra backend có đang chạy.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new ApiError(response.status, 'Máy chủ trả về dữ liệu không hợp lệ.');
  }

  if (!response.ok) {
    throw new ApiError(response.status, result.error || 'Yêu cầu không thành công.');
  }
  return result;
}

function showError(error) {
  return error.status ? `Lỗi ${error.status}: ${error.message}` : error.message;
}

function SearchBar({ value, onChange }) {
  return (
    <div className="search-field">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <circle cx="10.8" cy="10.8" r="6.7" stroke="currentColor" strokeWidth="1.8" />
        <path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <label className="sr-only" htmlFor="user-search">Tìm theo tên, email hoặc địa chỉ</label>
      <input
        id="user-search"
        type="search"
        value={value}
        maxLength={100}
        placeholder="Tìm theo tên, email, địa chỉ..."
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function UserTable({ users, page, limit, loading, deletingId, onEdit, onDelete }) {
  return (
    <div className="table-scroll" aria-busy={loading}>
      <table>
        <thead>
          <tr>
            <th scope="col">STT</th>
            <th scope="col">Họ tên</th>
            <th scope="col">Tuổi</th>
            <th scope="col">Email</th>
            <th scope="col">Địa chỉ</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td className="empty-cell" colSpan="6">Đang tải dữ liệu...</td>
            </tr>
          ) : users.length === 0 ? (
            <tr>
              <td className="empty-cell" colSpan="6">
                Không có người dùng phù hợp.
              </td>
            </tr>
          ) : users.map((user, index) => (
            <tr key={user._id}>
              <td className="row-number">{(page - 1) * limit + index + 1}</td>
              <td><span className="user-name">{user.name}</span></td>
              <td>{user.age}</td>
              <td><a className="email-link" href={`mailto:${user.email}`}>{user.email}</a></td>
              <td className="address-cell">{user.address || '—'}</td>
              <td>
                <div className="row-actions">
                  <button className="button button-edit" type="button" onClick={() => onEdit(user)} disabled={Boolean(deletingId)} aria-label={`Sửa ${user.name}`}>Sửa</button>
                  <button className="button button-delete" type="button" onClick={() => onDelete(user)} disabled={Boolean(deletingId)} aria-label={`Xóa ${user.name}`}>
                    {deletingId === user._id ? 'Đang xóa...' : 'Xóa'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pagination({ page, totalPages, total, limit, loading, onPageChange, onLimitChange }) {
  const displayPages = Math.max(totalPages, 1);
  const first = total === 0 ? 0 : (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <div className="pagination">
      <div className="pagination-summary">
        <span>{loading ? 'Đang tải dữ liệu...' : total === 0 ? 'Chưa có dữ liệu' : `Hiển thị ${first}–${last} trong ${total} người dùng`}</span>
        <label htmlFor="page-limit">Dòng/trang</label>
        <select id="page-limit" value={limit} onChange={(event) => onLimitChange(Number(event.target.value))} disabled={loading}>
          <option value="3">3</option>
          <option value="5">5</option>
          <option value="10">10</option>
        </select>
      </div>
      <div className="pagination-controls">
        <button className="button button-page" type="button" onClick={() => onPageChange(page - 1)} disabled={loading || page <= 1}>Trước</button>
        <span aria-live="polite">Trang <strong>{page}</strong> / {displayPages}</span>
        <button className="button button-page" type="button" onClick={() => onPageChange(page + 1)} disabled={loading || page >= displayPages}>Sau</button>
      </div>
    </div>
  );
}

function UserModal({ user, onClose, onSaved }) {
  const isEditing = Boolean(user);
  const [form, setForm] = useState({
    name: user?.name ?? '',
    age: user ? String(user.age) : '',
    email: user?.email ?? '',
    address: user?.address ?? ''
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const nameInput = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    nameInput.current?.focus();
    return () => previousFocus?.focus?.();
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose, saving]);

  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const name = form.name.trim();
    const ageText = form.age.trim();
    const email = form.email.trim().toLowerCase();
    const address = form.address.trim();
    const nextErrors = {};

    if (name.length < 2) nextErrors.name = 'Tên phải có ít nhất 2 ký tự.';
    if (!/^\d+$/.test(ageText) || !Number.isSafeInteger(Number(ageText))) {
      nextErrors.age = 'Tuổi phải là số nguyên lớn hơn hoặc bằng 0.';
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = 'Email không hợp lệ.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const normalized = { name, age: Number(ageText), email, address };
    let payload;
    if (isEditing) {
      const previous = {
        name: user.name.trim(),
        age: user.age,
        email: user.email.trim().toLowerCase(),
        address: (user.address ?? '').trim()
      };
      payload = Object.fromEntries(Object.entries(normalized).filter(([key, value]) => value !== previous[key]));
      if (Object.keys(payload).length === 0) {
        setSubmitError('Bạn chưa thay đổi thông tin nào.');
        return;
      }
    } else {
      payload = { name, age: normalized.age, email };
      if (address) payload.address = address;
    }

    setSaving(true);
    setSubmitError('');
    try {
      const result = await apiRequest(isEditing ? `/api/users/${user._id}` : '/api/users', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      onSaved(result.message, !isEditing);
    } catch (error) {
      setSubmitError(showError(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div>
            <span className="modal-kicker">HỒ SƠ NGƯỜI DÙNG</span>
            <h2 id="modal-title">{isEditing ? 'Sửa người dùng' : 'Thêm người dùng'}</h2>
          </div>
          <button className="modal-close" type="button" onClick={onClose} disabled={saving} aria-label="Đóng">×</button>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="modal-body">
            <div className="field">
              <label htmlFor="user-name">Họ tên <span aria-hidden="true">*</span></label>
              <input ref={nameInput} id="user-name" name="name" type="text" value={form.name} onChange={changeField} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} placeholder="Nguyễn Văn A" autoComplete="name" />
              {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="user-age">Tuổi <span aria-hidden="true">*</span></label>
              <input id="user-age" name="age" type="number" min="0" step="1" inputMode="numeric" value={form.age} onChange={changeField} aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? 'age-error' : undefined} placeholder="20" />
              {errors.age && <p className="field-error" id="age-error">{errors.age}</p>}
            </div>
            <div className="field">
              <label htmlFor="user-email">Email <span aria-hidden="true">*</span></label>
              <input id="user-email" name="email" type="email" value={form.email} onChange={changeField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} placeholder="ten@example.com" autoComplete="email" />
              {errors.email && <p className="field-error" id="email-error">{errors.email}</p>}
            </div>
            <div className="field">
              <label htmlFor="user-address">Địa chỉ <span className="optional">(không bắt buộc)</span></label>
              <input id="user-address" name="address" type="text" value={form.address} onChange={changeField} placeholder="Hà Nội" autoComplete="street-address" />
            </div>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}
          </div>
          <div className="modal-actions">
            <button className="button button-secondary" type="button" onClick={onClose} disabled={saving}>Hủy</button>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu người dùng'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const params = new URLSearchParams({ page: String(page), limit: String(limit), search });
        const result = await apiRequest(`/api/users?${params}`, { signal: controller.signal });
        const lastPage = Math.max(result.totalPages, 1);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setUsers(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch (error) {
        if (error.name !== 'AbortError') setLoadError(showError(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [page, limit, search, refreshKey]);

  const closeModal = React.useCallback(() => setModal(null), []);
  const saved = (message, created) => {
    setModal(null);
    setNotice(message);
    setActionError('');
    if (created) setPage(1);
    setRefreshKey((current) => current + 1);
  };

  const remove = async (user) => {
    if (deletingId || !window.confirm(`Bạn có chắc muốn xóa “${user.name}”?`)) return;
    setDeletingId(user._id);
    setActionError('');
    setNotice('');
    try {
      const result = await apiRequest(`/api/users/${user._id}`, { method: 'DELETE' });
      setNotice(result.message);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setActionError(showError(error));
    } finally {
      setDeletingId(null);
    }
  };

  const changeLimit = (nextLimit) => {
    setPage(1);
    setLimit(nextLimit);
  };

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero-top">
          <span className="brand-mark" aria-hidden="true">U</span>
          <span className="brand-name">EX3 / FULLSTACK</span>
        </div>
        <div className="hero-main">
          <div>
            <span className="eyebrow"><span className="live-dot" aria-hidden="true"></span> QUẢN LÝ DỮ LIỆU</span>
            <h1>Quản lý người dùng</h1>
            <p>Tra cứu, thêm và cập nhật hồ sơ trên MongoDB Atlas.</p>
          </div>
          <div className="hero-count"><strong>{total}</strong><span>người dùng</span></div>
        </div>
      </header>

      <main className="content-card">
        <div className="section-heading">
          <div>
            <span className="section-kicker">DANH SÁCH</span>
            <h2>Hồ sơ người dùng</h2>
          </div>
          <button className="button button-primary add-button" type="button" onClick={() => { setActionError(''); setModal({ kind: 'create' }); }}>
            <span aria-hidden="true">＋</span> Thêm người dùng
          </button>
        </div>

        <div className="toolbar">
          <SearchBar value={searchInput} onChange={setSearchInput} />
          <span className="result-count" aria-live="polite">{loading ? 'Đang cập nhật...' : `${total} kết quả`}</span>
        </div>

        {notice && <div className="message message-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng thông báo">×</button></div>}
        {actionError && <div className="message message-error" role="alert"><span>{actionError}</span><button type="button" onClick={() => setActionError('')} aria-label="Đóng thông báo">×</button></div>}
        {loadError && <div className="message message-error" role="alert"><span>{loadError}</span><button type="button" onClick={() => setRefreshKey((current) => current + 1)}>Thử lại</button></div>}

        <UserTable
          users={users}
          page={page}
          limit={limit}
          loading={loading}
          deletingId={deletingId}
          onEdit={(user) => { setActionError(''); setModal({ kind: 'edit', user }); }}
          onDelete={remove}
        />

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          loading={loading}
          onPageChange={setPage}
          onLimitChange={changeLimit}
        />
      </main>

      <footer className="page-footer">Ex3 FullStack · Node.js / Express / React / MongoDB Atlas</footer>
      {modal && <UserModal user={modal.kind === 'edit' ? modal.user : null} onClose={closeModal} onSaved={saved} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
