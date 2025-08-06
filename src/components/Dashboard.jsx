import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import axios from "axios";

const Dashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  const [estado, setEstado] = useState("PENDIENTE");
  const [assignedToId, setAssignedToId] = useState("");

  const token = localStorage.getItem("token");
  const userId = parseInt(localStorage.getItem("userId"), 10);

  useEffect(() => {
    if (!token || !userId) return;

    axios
      .get(`http://localhost:8080/api/v1/tareas/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        setTasks(response.data.data);
      })
      .catch((error) => {
        console.error("Error al obtener tareas:", error);
        setErrorMsg("No se pudieron cargar las tareas.");
      })
      .finally(() => setLoading(false));
  }, [token, userId]);
  const handleCreate = async (e) => {
    e.preventDefault();

    const nuevaTarea = {
      titulo,
      descripcion,
      fechaVencimiento,
      estado,
      createdBy: parseInt(localStorage.getItem("userId"), 10),
      assignedTo: parseInt(assignedToId),
    };

    try {
      const response = await axios.post(
        `http://localhost:8080/api/v1/tareas/${userId}`,
        nuevaTarea,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setTasks((prev) => [...prev, response.data.data]);
      setTitulo("");
      setDescripcion("");
      setFechaVencimiento("");
      setEstado("PENDIENTE");
      setAssignedToId("");
    } catch (error) {
      console.error("Error al crear tarea:", error);
      alert("Error al crear la tarea.");
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    navigate('/');
  };

  const handleDelete = (id) => {
    axios
      .delete(`http://localhost:8080/api/v1/tareas/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { username: localStorage.getItem("username") },
      })
      .then(() => {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      })
      .catch((error) => {
        console.error("Error al eliminar tarea:", error);
        alert("Error al eliminar la tarea.");
      });
  };

  if (loading) {
    return (
      <div className="container text-center mt-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2">Cargando tareas...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Mis tareas asignadas</h2>
        <button onClick={handleLogout} className="btn btn-secondary">
          Cerrar sesión
        </button>
      </div>
      <h2 className="mb-4">Mis tareas asignadas</h2>

      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

      {tasks.length === 0 ? (
        <p>No tienes tareas asignadas.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead className="table-dark">
              <tr>
                <th>Título</th>
                <th>Descripción</th>
                <th>Fecha Vencimiento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.titulo}</td>
                  <td>{t.descripcion}</td>
                  <td>{new Date(t.fechaVencimiento).toLocaleDateString()}</td>
                  <td>{t.estado}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(t.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* FORMULARIO PARA CREAR TAREA */}
      <hr className="my-5" />
      <h3 className="mb-3">Crear nueva tarea</h3>
      <form onSubmit={handleCreate}>
        <div className="mb-3">
          <label className="form-label">Título</label>
          <input
            className="form-control"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Descripción</label>
          <textarea
            className="form-control"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Fecha Vencimiento</label>
          <input
            type="date"
            className="form-control"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Estado</label>
          <select
            className="form-select"
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="PENDIENTE">PENDIENTE</option>
            <option value="EN_PROGRESO">EN_PROGRESO</option>
            <option value="COMPLETADA">COMPLETADA</option>
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">ID del asignado</label>
          <input
            type="number"
            className="form-control"
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-success">
          Crear Tarea
        </button>
      </form>
    </div>
  );
};

export default Dashboard;
