import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Axios from "../config/axios";
import "../App.css";

function Catalogo() {
  const navigate = useNavigate();
  const imagenPredeterminada =
    "https://www.shutterstock.com/image-vector/image-coming-soon-no-picture-video-2450891047";

  const [mascotas, setMascotas] = useState([]);
  const [perdidas, setPerdidas] = useState([]);
  const [filtroEstatus, setFiltroEstatus] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [mostrarAlerta, setMostrarAlerta] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    cargarMascotas();
    cargarMascotasPerdidas();
    verificarSesion();
  }, []);

  const cargarMascotas = async () => {
    try {
      const res = await Axios.get("http://localhost:3001/animales");
      setMascotas(res.data);
    } catch (err) {
      console.log("Error al obtener animales:", err);
    }
  };

  const cargarMascotasPerdidas = async () => {
    try {
      const res = await Axios.get("http://localhost:3001/mascotas-perdidas");
      setPerdidas(res.data);
    } catch (err) {
      console.log("Error al obtener mascotas perdidas:", err);
    }
  };

  // ✅ VERIFICACIÓN DE SESIÓN CORRECTA (del código 2)
  const verificarSesion = async () => {
    try {
      const res = await Axios.get("http://localhost:3001/usuario-actual", {
        withCredentials: true,
      });
      
      if (res.data && res.data.usuario) {
        setUsuario(res.data.usuario);
      } else {
        setUsuario(null);
      }
    } catch (err) {
      console.log("Error al verificar sesión:", err);
      setUsuario(null);
    } finally {
      setCargandoSesion(false);
    }
  };

  const handleFiltro = (e) => {
    setFiltroEstatus(e.target.value);
  };

  const handleAdoptar = async (mascotaId) => {
    // ✅ VERIFICACIÓN DE SESIÓN CORRECTA (del código 2)
    try {
      // Verificar sesión primero
      await Axios.get("http://localhost:3001/usuario-actual", {
        withCredentials: true,
      });
      
      // Si llegamos aquí, hay sesión activa
      navigate(`/solicitud/${mascotaId}`);
      
    } catch (err) {
      // No hay sesión, mostrar alerta y redirigir
      setMostrarAlerta(true);
      setTimeout(() => {
        navigate("/auth");
      }, 2000);
    }
  };
  
  const handleEditar = async (mascotaId) => {
    // ✅ VERIFICACIÓN DE SESIÓN CORRECTA (IGUAL QUE handleAdoptar)
    try {
      // Verificar sesión primero
      await Axios.get("http://localhost:3001/usuario-actual", {
        withCredentials: true,
      });
      
      // Verificar si es empleado
      const esEmp = esEmpleado(); // Llama a la función que ya tienes definida
      
      if (!esEmp) {
        // Si no es empleado, mostrar alerta y redirigir
        setMostrarAlerta(true);
        setTimeout(() => {
          navigate("/auth");
        }, 2000);
        return;
      }
      
      // Si es empleado y tiene sesión, redirigir a edición
      navigate(`/form-catalogo/${mascotaId}`); 
      
    } catch (err) {
      // No hay sesión, mostrar alerta y redirigir
      setMostrarAlerta(true);
      setTimeout(() => {
        navigate("/auth");
      }, 2000);
    }
  };

  // ✅ Función para verificar si el usuario es empleado (del código 2)
  const esEmpleado = () => {
    if (!usuario) return false;
    
    // Verificar de diferentes maneras según la estructura de datos
    console.log("Usuario actual:", usuario);
    
    // Ajusta estas condiciones según cómo tu backend devuelve el rol
    if (usuario.tipo === "empleado") return true;
    if (usuario.tipo === "Empleado") return true;
    if (usuario.rol === "empleado") return true;
    if (usuario.rol === "Empleado") return true;
    if (usuario.role === "empleado") return true;
    if (usuario.role === "Empleado") return true;
    if (usuario.isEmpleado === true) return true;
    
    return false;
  };

  // Función para verificar si el usuario está autenticado
  const estaAutenticado = () => {
    return usuario !== null;
  };

  const mascotasFiltradas = mascotas.filter(
    (m) =>
      (!busqueda ||
        m.nombre?.toLowerCase().includes(busqueda.trim().toLowerCase())) &&
      (!filtroEstatus || m.estatus === filtroEstatus)
  );

  const perdidasFiltradas = perdidas.filter(
    (m) =>
      !busqueda ||
      m.nombre?.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  // Mostrar indicador de carga mientras se verifica la sesión
  if (cargandoSesion) {
    return (
      <Container className="catalogo-container my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando catálogo...</p>
      </Container>
    );
  }

  return (
    <Container className="catalogo-container my-5">
      {/* Alerta de inicio de sesión requerido */}
      {mostrarAlerta && (
        <Alert 
          variant="warning" 
          dismissible 
          onClose={() => setMostrarAlerta(false)}
          className="position-fixed top-0 start-50 translate-middle-x mt-3"
          style={{ zIndex: 9999, width: "90%", maxWidth: "500px" }}
        >
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            Inicio de sesión requerido
          </Alert.Heading>
          <p>Por favor inicia sesión para poder adoptar una mascota. Serás redirigido al login...</p>
        </Alert>
      )}

      {/* Información de depuración - QUITAR en producción */}
      {usuario && (
        <div className="alert alert-info mb-3 py-2 d-flex justify-content-between align-items-center" style={{ fontSize: '0.9rem' }}>
          <small>
            <strong>Sesión activa:</strong> 
            {esEmpleado() ? ' 👨‍💼 Empleado' : ' 👤 Usuario'} - 
            {usuario.nombre ? ` ${usuario.nombre}` : ''}
            {usuario.nombre_completo ? ` ${usuario.nombre_completo}` : ''}
            {usuario.email ? ` (${usuario.email})` : ''}
          </small>
          <small className="badge bg-primary">
            {esEmpleado() ? 'Puede editar mascotas' : 'Puede adoptar mascotas'}
          </small>
        </div>
      )}

      {/* Botón para agregar nueva mascota (solo para empleados) */}
      {esEmpleado() && (
        <div className="d-flex justify-content-end mb-3">
          <Button
            variant="primary"
            onClick={() => navigate("/form-catalogo/nuevo")}
            className="d-flex align-items-center gap-2"
          >
            <i className="bi bi-plus-circle"></i> Agregar Nueva Mascota
          </Button>
        </div>
      )}

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2
          className="text-center text-md-start mb-0"
          style={{ color: "#4f46e5", fontWeight: "700" }}
        >
          🐾 Catálogo de Mascotas
        </h2>

        <Form.Control
          type="text"
          placeholder="Buscar por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{
            width: "250px",
            fontSize: "1rem",
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            border: "1px solid #d1d5db",
          }}
        />

        <Form.Select
          value={filtroEstatus}
          onChange={handleFiltro}
          style={{
            width: "220px",
            fontSize: "1rem",
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            border: "1px solid #d1d5db",
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
          }}
        >
          <option value="">Todos los estatus</option>
          <option value="En Adopción">En Adopción</option>
          <option value="Adoptado">Adoptado</option>
          <option value="Perdido">Perdido</option>
          <option value="Entregado">Entregado</option>
        </Form.Select>
      </div>

      {/* Mascotas normales - USANDO EL DISEÑO DE CARDS DEL CÓDIGO 1 */}
      <Row className="g-4 mb-5">
        {mascotasFiltradas.length > 0 ? (
          mascotasFiltradas.map((m) => (
            <Col key={m.id} xs={12} sm={6} lg={4}>
              <Card className="card-animal position-relative shadow-sm border-0 h-100">
                <div style={{ position: "relative" }}>
                  <Card.Img
                    variant="top"
                    src={m.imagenMain || imagenPredeterminada}
                    alt={m.nombre}
                    style={{
                      height: "250px",
                      objectFit: "cover",
                      borderTopLeftRadius: "0.75rem",
                      borderTopRightRadius: "0.75rem",
                    }}
                  />
                  <span className="etiqueta-especie">
                    {m.especie || "Desconocido"}
                  </span>
                  <span
                    className={`etiqueta-estatus ${(
                      m.estatus || "En adopción"
                    )
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {m.estatus || "En adopción"}
                  </span>
                </div>

                <Card.Body className="card-animal-body d-flex flex-column">
                  <div className="contenido-scroll flex-grow-1">
                    {/* MEJOR PRESENTACIÓN DE INFORMACIÓN (del código 1) */}
                    <h5 className="mb-3">{m.nombre}</h5>
                    <ul className="list-unstyled mb-3">
                      <li className="mb-2">
                        <i className="bi bi-gender-ambiguous text-primary me-2"></i>
                        <strong>Sexo:</strong> {m.sexo || "N/A"}
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-calendar-heart text-primary me-2"></i>
                        <strong>Edad:</strong> {m.edadAprox || "No especificada"}
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-rulers text-primary me-2"></i>
                        <strong>Tamaño:</strong> {m.tamaño || m.tamano || "No especificado"}
                      </li>
                      {m.marcas && (
                        <li className="mb-2">
                          <i className="bi bi-palette text-primary me-2"></i>
                          <strong>Color / Marcas:</strong> {m.marcas}
                        </li>
                      )}
                      {m.rasgos && (
                        <li className="mb-2">
                          <i className="bi bi-star text-primary me-2"></i>
                          <strong>Rasgos:</strong> {m.rasgos}
                        </li>
                      )}
                    </ul>
                    
                    {m.descripcion && (
                      <p className="text-muted small mt-2 mb-0">{m.descripcion}</p>
                    )}
                  </div>

                  <div className="d-flex justify-content-between mt-3 pt-3 border-top">
                    {/* Botón de Editar - SOLO PARA EMPLEADOS */}
                    {esEmpleado() && (
                      <Button
                        className="btn btn-warning d-flex align-items-center gap-1"
                        size="sm"
                        onClick={() => handleEditar(m.id)} 
                        title="Editar información de la mascota"
                      >
                        <i className="bi bi-pencil-fill"></i> Editar
                      </Button>
                    )}
                    
                    {/* Botón de Adoptar */}
                    <Button
                      className="btn btn-success d-flex align-items-center gap-1"
                      size="sm"
                      onClick={() => handleAdoptar(m.id)}
                      disabled={m.estatus !== "En Adopción" || !estaAutenticado()}
                      title={
                        !estaAutenticado() ? "Debes iniciar sesión para adoptar" :
                        m.estatus !== "En Adopción" ? "Esta mascota no está disponible para adopción" : 
                        "Iniciar proceso de adopción"
                      }
                      style={!esEmpleado() ? { marginLeft: 'auto' } : {}}
                    >
                      <i className="bi bi-heart-fill"></i> Adoptar
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col xs={12}>
            <Alert variant="info" className="text-center">
              <i className="bi bi-info-circle me-2"></i>
              No hay mascotas que coincidan con tu búsqueda o filtro.
            </Alert>
          </Col>
        )}
      </Row>

      {/* Mascotas perdidas - USANDO EL DISEÑO DE CARDS DEL CÓDIGO 1 */}
      <h3 style={{ color: "#dc2626", fontWeight: "700", marginBottom: "20px" }}>
        🆘 Mascotas Perdidas por la Ciudadanía
      </h3>

      <Row className="g-4">
        {perdidasFiltradas.length > 0 ? (
          perdidasFiltradas.map((m) => (
            <Col key={m.id} xs={12} sm={6} lg={4}>
              <Card className="card-animal position-relative shadow-sm border-0 h-100 border-danger">
                <div style={{ position: "relative" }}>
                  <Card.Img
                    variant="top"
                    src={m.imagenMain || imagenPredeterminada}
                    alt={m.nombre}
                    style={{
                      height: "250px",
                      objectFit: "cover",
                      borderTopLeftRadius: "0.75rem",
                      borderTopRightRadius: "0.75rem",
                    }}
                  />
                  <span className="etiqueta-especie bg-danger">
                    {m.especie || "Desconocido"}
                  </span>
                  <span className="badge bg-danger position-absolute top-0 end-0 m-2">
                    PERDIDO
                  </span>
                </div>

                <Card.Body className="card-animal-body d-flex flex-column">
                  <div className="contenido-scroll flex-grow-1">
                    {/* MEJOR PRESENTACIÓN DE INFORMACIÓN (del código 1) */}
                    <h5 className="mb-3 text-danger">{m.nombre}</h5>
                    <ul className="list-unstyled mb-3">
                      <li className="mb-2">
                        <i className="bi bi-gender-ambiguous text-danger me-2"></i>
                        <strong>Sexo:</strong> {m.sexo || "N/A"}
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-calendar-heart text-danger me-2"></i>
                        <strong>Edad:</strong> {m.edadAprox || "No especificada"}
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-rulers text-danger me-2"></i>
                        <strong>Tamaño:</strong> {m.tamaño || m.tamano || "No especificado"}
                      </li>
                      {m.marcas && (
                        <li className="mb-2">
                          <i className="bi bi-palette text-danger me-2"></i>
                          <strong>Color / Marcas:</strong> {m.marcas}
                        </li>
                      )}
                      {m.rasgos && (
                        <li className="mb-2">
                          <i className="bi bi-star text-danger me-2"></i>
                          <strong>Rasgos:</strong> {m.rasgos}
                        </li>
                      )}
                    </ul>
                    
                    {m.descripcion && (
                      <p className="text-muted small mt-2 mb-0">{m.descripcion}</p>
                    )}
                  </div>

                  <div className="d-flex justify-content-center mt-3 pt-3 border-top">
                    <Button
                      className="btn btn-danger d-flex align-items-center gap-2 w-100"
                      size="sm"
                      onClick={() =>
                        navigate(`/reportar-avistamiento/${m.id}`)
                      }
                    >
                      <i className="bi bi-exclamation-triangle"></i> Reportar
                      Avistamiento
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col xs={12}>
            <Alert variant="success" className="text-center">
              <i className="bi bi-check-circle me-2"></i>
              No hay mascotas perdidas registradas en este momento.
            </Alert>
          </Col>
        )}
      </Row>
    </Container>
  );
}

export default Catalogo;