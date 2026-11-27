import { useState, useEffect } from "react";
import HomePage from "./HomePage";
import "./App.css";

function getWarrantyStatus(warrantyEnd) {
  const today = new Date();
  const expiry = new Date(warrantyEnd);

  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);

  const difference = expiry - today;
  const daysLeft = Math.ceil(difference / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return {
      text: "Expired",
      className: "expired",
    };
  }

  if (daysLeft <= 30) {
    return {
      text: "Expiring Soon",
      className: "expiring",
    };
  }

  return {
    text: "Active",
    className: "active",
  };
}
function App() {
  const [products, setProducts] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showLogin, setShowLogin] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const logout = () => {
    setLoggedInUser(null);
    setProducts([]);
    setDocuments([]);
    setActivePage("dashboard");
  };
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");

  useEffect(() => {
  const loadProducts = async () => {
    try {
      const response = await fetch(
        `http://localhost:8000/api.php?userId=${loggedInUser.id}`
      );
      const data = await response.json();

      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Failed to load products:", error);
    }
  };

 if (loggedInUser) {
  loadProducts();
}

}, [loggedInUser]);

useEffect(() => {
  const loadDocuments = async () => {
    try {
      const response = await fetch(
     `http://localhost:8000/api.php?documents=true&userId=${loggedInUser.id}`
      );

      const data = await response.json();

      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (error) {
      console.error("Failed to load documents:", error);
    }
  };

if (loggedInUser) {
  loadDocuments();
}

}, [loggedInUser]);

  const [form, setForm] = useState({
    productName: "",
    category: "",
    subCategory: "",
    otherCategory: "",
    purchaseDate: "",
    warrantyEnd: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

 const addProduct = async (e) => {
  e.preventDefault();

e.preventDefault();

if (form.warrantyEnd < form.purchaseDate) {
  alert("Warranty end date cannot be before purchase date");
  return;
}

if (!form.productName.trim()) {
  alert("Product name cannot be empty");
  return;
}

if (!form.category) {
  alert("Please select a category");
  return;
}

try {  const response = await fetch("http://localhost:8000/api.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        userId: loggedInUser.id
      }),
    });

    const data = await response.json();

    if (data.success) {
      setProducts([
        ...products,
        data.product,
      ]);

      setForm({
                productName: "",
                category: "",
                subCategory: "",
                otherCategory: "",
                purchaseDate: "",
                warrantyEnd: "",
              });

      setShowForm(false);
    } else {
      alert(data.message || "Failed to add product");
    }
       } catch (error) {
       console.error(error);
        alert("Could not connect to PHP backend");
      }
  };
const updateProduct = async (e) => {
  e.preventDefault();

  if (form.warrantyEnd < form.purchaseDate) {
    alert("Warranty end date cannot be before purchase date");
    return;
  }

  try {
    const response = await fetch("http://localhost:8000/api.php", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
     body: JSON.stringify({
        id: editingId,
        ...form,
        userId: loggedInUser.id,
      }),
    });

    const data = await response.json();

    if (data.success) {
      setProducts(
        products.map((product) =>
          product.id === editingId
            ? { ...product, ...form }
            : product
        )
      );

          setForm({
        productName: "",
        category: "",
        subCategory: "",
        otherCategory: "",
        purchaseDate: "",
        warrantyEnd: "",
      });

      setEditingId(null);
      setShowForm(false);
    } else {
      alert(data.message || "Failed to update product");
    }
  } catch (error) {
    console.error(error);
    alert("Could not connect to PHP backend");
  }
};
  if (!loggedInUser && !showLogin && !showRegister) {
    return (
      <HomePage
        onLogin={() => setShowLogin(true)}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

return (
  <div className={`app ${!loggedInUser ? "auth-mode" : ""}`}>

      {/* Sidebar */}
      
<aside className="sidebar">
  <div className="sidebar-brand">
  <img src="/images/logo.svg" alt="Warranty Tracker Logo" />
  <h2>Warranty Tracker</h2>
</div>

  <div className="sidebar-profile">
    <div className="profile-avatar">
      {loggedInUser?.name
        ?.split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()}
    </div>

    <div className="profile-info">
      <strong>Welcome back,</strong>
      <span>{loggedInUser?.name}</span>
      <small>{loggedInUser?.email}</small>
    </div>
  </div>

  <div className="sidebar-navigation">
    <button
      className={`menu ${activePage === "dashboard" ? "active" : ""}`}
      onClick={() => setActivePage("dashboard")}
    >
      Dashboard
    </button>

    <button
      className={`menu ${activePage === "products" ? "active" : ""}`}
      onClick={() => setActivePage("products")}
    >
      My Products
    </button>

    <button
      className={`menu ${activePage === "expiring" ? "active" : ""}`}
      onClick={() => setActivePage("expiring")}
    >
      Expiring Soon
    </button>

    <button
      className={`menu ${activePage === "documents" ? "active" : ""}`}
      onClick={() => setActivePage("documents")}
    >
      Documents
    </button>
  </div>

  <div className="sidebar-bottom">
    <button className="sidebar-logout" onClick={logout}>
      Logout
    </button>
  </div>
</aside>


      {/* Main Content */}
      <main className="main">
        {loggedInUser && (
  <>
        <header className="header">

  <div className="header-title">
    <h1>
      {activePage === "products"
        ? "My Products"
        : activePage === "expiring"
        ? "Expiring Soon"
        : activePage === "documents"
        ? "Documents"
        : "Dashboard"}
    </h1>

  <p>
  {activePage === "products"
    ? "View, organize, and manage all your registered products"
    : activePage === "expiring"
    ? "Monitor warranties that are approaching their expiration date"
    : activePage === "documents"
    ? "Manage invoices, receipts, and warranty documents in one place"
    : "Get a quick overview of your products, warranties, and documents"}
</p>
</div>

  {activePage === "dashboard" && (
    <>
      <div className="header-left">

        {!loggedInUser && (
          <button
            className="add-btn"
            onClick={() => setShowRegister(true)}
          >
            Register
          </button>
        )}

        {loggedInUser && (
          <button
            className="add-btn"
            onClick={() => setShowForm(true)}
          >
            + Add Product
          </button>
        )}

      </div>

    </>
  )}

</header>

        {activePage === "dashboard" && (
          <>
             {/* Statistics */}
              <section className="stats">

          <div className="card">
            <h3>Total Products</h3>
            <strong>{products.length}</strong>
          </div>

          <div className="card">
           <h3>Active Warranties</h3>
          <strong>
            {products.filter(
              (product) =>
                getWarrantyStatus(product.warrantyEnd).className === "active"
            ).length}
          </strong>
          </div>

          <div className="card">
            <h3>Expiring Soon</h3>
            <strong>
              {products.filter(
                (product) =>
                  getWarrantyStatus(product.warrantyEnd).className === "expiring"
              ).length}
            </strong>
          </div>

          <div className="card">
            <h3>Documents</h3>
            <strong>{documents.length}</strong>
          </div>

        </section>

        {/* Products */}
        <section className="products-section">
          <div className="section-header">
            <h2>My Products</h2>
          </div>

          {products.length === 0 ? (
            <div className="empty">
              <h3>No products added yet</h3>
              <p>
                Add your first product to start tracking its warranty.
              </p>

              {loggedInUser && (
                <button
                  className="add-btn"
                  onClick={() => setShowForm(true)}
                >
                  + Add Your First Product
                </button>
              )}
            </div>
          ) : (
            <div className="product-list">

              {products.map((product) => (
                <div className="product-card" key={product.id}>

                  <div>
                    <h3>{product.productName}</h3>
                    <p>Category: {product.category}</p>

{product.subCategory && (
  <p>Product Type: {product.subCategory}</p>
)}

{product.otherCategory && (
  <p>Specified Type: {product.otherCategory}</p>
)}

<p>Purchased: {product.purchaseDate}</p>
<p>Warranty Until: {product.warrantyEnd}</p>
                    {documents
                    .filter((document) => document.productId === product.id)
                    .map((document) => (
                      <p key={document.id}>
                        📄 {document.originalName}
                      </p>
                    ))}
                  </div>

<div className="product-actions">

  <span className={`status ${getWarrantyStatus(product.warrantyEnd).className}`}>
    {getWarrantyStatus(product.warrantyEnd).text}
  </span>

</div>
                </div>
              ))}

            </div>
          )}

    </section>
       </>
  )}
{activePage === "products" && (
  <section className="products-section">

    
    
    

{loggedInUser ? (
  <div>

    <div className="product-filters">

      {/* Search */}
      <input
        type="text"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* Category Filter */}
      <select
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
      >
        <option value="All">All Categories</option>

        {[...new Set(products.map((product) => product.category))].map(
          (category) => (
            <option key={category} value={category}>
              {category}
            </option>
          )
        )}
      </select>

      {/* Status Filter */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="All">All Status</option>
        <option value="Active">Active</option>
        <option value="Expired">Expired</option>
      </select>

    </div>

    {/* Product List */}
        <div className="product-list">

          {products
  .filter(
    (product) =>
      product.productName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) &&
      (categoryFilter === "All" ||
        product.category === categoryFilter) &&
      (statusFilter === "All" ||
        (statusFilter === "Active" &&
          getWarrantyStatus(product.warrantyEnd).className === "active") ||
        (statusFilter === "Expired" &&
          getWarrantyStatus(product.warrantyEnd).className === "expired"))
  )
  .map((product) => (
    
              <div className="product-card" key={product.id}>

                <div>

                  <h3>{product.productName}</h3>

<p>Category: {product.category}</p>

{product.subCategory && (
  <p>Product Type: {product.subCategory}</p>
)}

{product.otherCategory && (
  <p>Specified Type: {product.otherCategory}</p>
)}

<p>Purchased: {product.purchaseDate}</p>
<p>Warranty Until: {product.warrantyEnd}</p>
                  {documents
                    .filter(
                      (document) =>
                        document.productId === product.id
                    )
                    .map((document) => (
                      <p key={document.id}>
                        📄 {document.originalName}
                      </p>
                    ))}

                </div>

                <div className="product-actions">

                  <span
                    className={`status ${
                      getWarrantyStatus(product.warrantyEnd).className
                    }`}
                  >
                    {getWarrantyStatus(product.warrantyEnd).text}
                  </span>

                  {/* Edit */}
                  <button
                    className="edit-btn"
                    onClick={() => {

                      setEditingId(product.id);

                      setForm({
                              productName: product.productName,
                              category: product.category,
                              subCategory: product.subCategory || "",
                              otherCategory: product.otherCategory || "",
                              purchaseDate: product.purchaseDate,
                              warrantyEnd: product.warrantyEnd,
                            });

                      setShowForm(true);
                    }}
                  >
                    Edit
                  </button>

                  {/* Delete */}
                  <button
                    className="delete-btn"
                    onClick={async () => {

                      if (
                        !window.confirm(
                          "Are you sure you want to delete this product?"
                        )
                      ) {
                        return;
                      }

                      try {

                        const response = await fetch(
                          "http://localhost:8000/api.php",
                          {
                            method: "DELETE",

                            headers: {
                              "Content-Type": "application/json",
                            },

                            body: JSON.stringify({
                              id: product.id,
                              userId: loggedInUser.id,
                            }),
                          }
                        );

                        const data = await response.json();

                        if (data.success) {

                          setProducts(
                            products.filter(
                              (p) => p.id !== product.id
                            )
                          );

                        } else {

                          alert(
                            data.message ||
                              "Failed to delete product"
                          );

                        }

                      } catch (error) {

                        console.error(error);

                        alert(
                          "Could not connect to PHP backend"
                        );

                      }
                    }}
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

        </div>

      </div>

    ) : (

      <div className="empty">

        <h3>Please login to access your products</h3>

        <p>
          Login to add and manage your warranty products.
        </p>

        <button
          className="add-btn"
          onClick={() => setShowLogin(true)}
        >
          Login
        </button>

      </div>

    )}

  </section>
)}

{activePage === "expiring" && (
  <section className="products-section">

    
    
    

    {loggedInUser ? (
      <div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>

          {[...new Set(products.map((product) => product.category))].map(
            (category) => (
              <option key={category} value={category}>
                {category}
              </option>
            )
          )}
        </select>

        {/* Expiring Product List */}
        <div className="product-list">

          {products
            .filter(
              (product) =>
                getWarrantyStatus(product.warrantyEnd).className ===
                  "expiring" &&
                product.productName
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()) &&
                (categoryFilter === "All" ||
                  product.category === categoryFilter)
            )
            .map((product) => (

              <div className="product-card" key={product.id}>

                <div>

                  <h3>{product.productName}</h3>

                <p>Category: {product.category}</p>

{product.subCategory && (
  <p>Product Type: {product.subCategory}</p>
)}

{product.otherCategory && (
  <p>Specified Type: {product.otherCategory}</p>
)}

<p>Purchased: {product.purchaseDate}</p>
<p>Warranty Until: {product.warrantyEnd}</p>
                  {documents
                    .filter(
                      (document) =>
                        document.productId === product.id
                    )
                    .map((document) => (
                      <p key={document.id}>
                        📄 {document.originalName}
                      </p>
                    ))}

                </div>

<div className="product-actions">

  <span
    className={`status ${
      getWarrantyStatus(product.warrantyEnd).className
    }`}
  >
    {getWarrantyStatus(product.warrantyEnd).text}
  </span>

</div>

              </div>

            ))}

        </div>

        {/* No Expiring Products */}
        {products.filter(
          (product) =>
            getWarrantyStatus(product.warrantyEnd).className ===
              "expiring" &&
            product.productName
              .toLowerCase()
              .includes(searchTerm.toLowerCase()) &&
            (categoryFilter === "All" ||
              product.category === categoryFilter)
        ).length === 0 && (
          <div className="empty">

            <h3>No warranties expiring soon</h3>

            <p>You're all caught up!</p>

          </div>
        )}

      </div>
    ) : (

      <div className="empty">

        <h3>Please login to access your expiring warranties</h3>

        <p>
          Login to view products with warranties expiring soon.
        </p>

        <button
          className="add-btn"
          onClick={() => setShowLogin(true)}
        >
          Login
        </button>

      </div>

    )}

  </section>
)}

{activePage === "documents" && (
  <section className="products-section">

    
{loggedInUser ? (
  <div>
    <p>Upload invoices, receipts, and warranty documents here.</p>
    
      <select
        id="documentProduct"
        defaultValue=""
      >
        <option value="">Select Product</option>

        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.productName}
          </option>
        ))}
      </select>

      {documents.length === 0 ? (
        <div className="empty">
          <h3>No documents added yet</h3>
          <p>Your uploaded documents will appear here.</p>
        </div>
      ) : (
        <div className="product-list">

          {documents.map((document) => (
            <div className="product-card" key={document.id}>

             <div>
             <h3>{document.originalName}</h3>
            <p>
              Product:{" "}
              {products.find((product) => product.id === document.productId)
                ?.productName || "Unknown Product"}
            </p>
            <p>Type: {document.fileType}</p>

              <button
                className="edit-btn"
                onClick={() => {
                  window.open(
                    `http://localhost:8000/api.php?file=${encodeURIComponent(document.fileName)}`,
                    "_blank"
                  );
                }}
              >
                View
              </button>

              <button
                className="delete-btn"
                onClick={async () => {

                  const confirmDelete = window.confirm(
                    "Are you sure you want to delete this document?"
                  );

                  if (!confirmDelete) {
                    return;
                  }

                  try {

                    const response = await fetch(
                        `http://localhost:8000/api.php?document=${documentId}&userId=${loggedInUser.id}`,
                        {
                          method: "DELETE",
                        }
                      )

                    const data = await response.json();

                    if (data.success) {

                      alert("Document deleted successfully!");

                      setDocuments(
                        documents.filter((item) => item.id !== document.id)
                      );

                    } else {

                      alert(data.message || "Could not delete document");

                    }

                  } catch (error) {

                    console.error(error);
                    alert("Could not connect to PHP backend");

                  }

                }}
              >
                Delete
              </button>
            </div>
            </div>
          ))}

        </div>
      )}

      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={async (e) => {

          const file = e.target.files[0];

          const productId = document.getElementById("documentProduct").value;
          
          if (!productId) {
            alert("Please select a product first");
            e.target.value = "";
            return;
          }
          if (!file) {
            return;
          }

            const formData = new FormData();

            formData.append("document", file);
            formData.append("productId", productId);
            formData.append("userId", loggedInUser.id);

          try {

            const response = await fetch(
              "http://localhost:8000/api.php",
              {
                method: "POST",
                body: formData,
              }
            );

            const data = await response.json();

            if (data.success) {

              alert("Document uploaded successfully!");

             const documentsResponse = await fetch(
              `http://localhost:8000/api.php?documents=true&userId=${loggedInUser.id}`
            );
              const documentsData =
                await documentsResponse.json();

              if (documentsData.success) {
                setDocuments(documentsData.documents);
              }

            } else {

              alert(data.message || "Upload failed");

            }

          } catch (error) {

            console.error(error);
            alert("Could not connect to PHP backend");

          }

        }}
      />

    </div>
  ) : (
    <div className="empty">
      <h3>Please login to access your documents</h3>
      <p>Login to upload and manage your warranty documents.</p>

      <button
        className="add-btn"
        onClick={() => setShowLogin(true)}
      >
        Login
      </button>
    </div>
  )}
  </section>
)}
  </>
)}
    {/* Add Product Form */}

      {showRegister && (
  <div className="modal">

    <div className="form-box">

      <h2>Create Account</h2>

      <form
        onSubmit={async (e) => {

          e.preventDefault();
         e.preventDefault();

if (!registerForm.name.trim()) {
  alert("Name cannot be empty");
  return;
}

if (registerForm.password.length < 6) {
  alert("Password must be at least 6 characters");
  return;
}
          if (registerForm.password !== registerForm.confirmPassword) {
            alert("Passwords do not match");
            return;
          }

          try {

            const response = await fetch(
              "http://localhost:8000/api.php?register=true",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(registerForm)
              }
            );

            const data = await response.json();

            if (data.success) {

  alert("Registration successful! Welcome " + data.user.name);

  setLoggedInUser(data.user);

  setRegisterForm({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  setShowRegister(false);

            } else {

              alert(data.message || "Registration failed");

            }

          } catch (error) {

            console.error(error);
            alert("Could not connect to PHP backend");

          }

        }}
      >

        <input
          type="text"
          placeholder="Name"
          value={registerForm.name}
          onChange={(e) =>
            setRegisterForm({
              ...registerForm,
              name: e.target.value
            })
          }
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={registerForm.email}
          onChange={(e) =>
            setRegisterForm({
              ...registerForm,
              email: e.target.value
            })
          }
          required
        />

        <div className="password-field">
  <input
    type={showRegisterPassword ? "text" : "password"}
    placeholder="Password"
    value={registerForm.password}
    onChange={(e) =>
      setRegisterForm({
        ...registerForm,
        password: e.target.value,
      })
    }
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
  >
    {showRegisterPassword ? "🙈" : "👁️"}
  </button>
</div>
        <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={registerForm.confirmPassword}
            onChange={(e) =>
              setRegisterForm({
                ...registerForm,
                confirmPassword: e.target.value,
              })
            }
          />
        <div className="form-buttons">

          <button
            type="button"
            className="cancel-btn"
            onClick={() => setShowRegister(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-btn"
          >
            Register
          </button>

        </div>

      </form>

    </div>

   </div>
)}

{showLogin && (
  <div className="modal">

    <div className="form-box">

      <h2>Login</h2>

      <form
  onSubmit={async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:8000/api.php?login=true",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(loginForm)
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Login successful! Welcome " + data.user.name);

        setLoggedInUser(data.user);

        setLoginForm({
          email: "",
          password: ""
        });

        setShowLogin(false);
      } else {
        alert(data.message || "Login failed");
      }

    } catch (error) {
      console.error(error);
      alert("Could not connect to PHP backend");
    }
  }}
>

        <input
          type="email"
          placeholder="Email"
          value={loginForm.email}
          onChange={(e) =>
            setLoginForm({
              ...loginForm,
              email: e.target.value
            })
          }
          required
        />

        <div className="password-field">
  <input
    type={showLoginPassword ? "text" : "password"}
    placeholder="Password"
    value={loginForm.password}
    onChange={(e) =>
      setLoginForm({
        ...loginForm,
        password: e.target.value,
      })
    }
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowLoginPassword(!showLoginPassword)}
  >
    {showLoginPassword ? "🙈" : "👁️"}
  </button>
</div>

        <div className="form-buttons">

          <button
            type="button"
            className="cancel-btn"
            onClick={() => setShowLogin(false)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-btn"
          >
            Login
          </button>

        </div>

      </form>

    </div>

  </div>
)}

        {showForm && (
          <div className="modal">

            <div className="form-box">

              <h2>{editingId ? "Edit Product" : "Add Product"}</h2>

              <form onSubmit={editingId ? updateProduct : addProduct}>

                <input
                  type="text"
                  name="productName"
                  placeholder="Product Name"
                  value={form.productName}
                  onChange={handleChange}
                  required
                />
{/* Category */}
<label>Category</label>

<select
  name="category"
  value={form.category}
  onChange={(e) => {
    setForm({
      ...form,
      category: e.target.value,
      subCategory: "",
      otherCategory: "",
    });
  }}
  required
>
  <option value="">Select Category</option>
  <option value="Computers & Electronics">
    Computers & Electronics
  </option>
  <option value="Mobile Devices">Mobile Devices</option>
  <option value="Home Entertainment">Home Entertainment</option>
  <option value="Home Appliances">Home Appliances</option>
  <option value="Vehicles">Vehicles</option>
  <option value="Other">Other</option>
</select>


{/* Computers & Electronics */}
{form.category === "Computers & Electronics" && (
  <>
    <label>Sub-Category</label>

    <select
      name="subCategory"
      value={form.subCategory}
      onChange={handleChange}
      required
    >
      <option value="">Select Sub-Category</option>
      <option value="Laptop">Laptop</option>
      <option value="Desktop PC">Desktop PC</option>
      <option value="Monitor">Monitor</option>
      <option value="Keyboard">Keyboard</option>
      <option value="Mouse">Mouse</option>
      <option value="Webcam">Webcam</option>
      <option value="Headphones">Headphones</option>
      <option value="Other">Other</option>
    </select>
  </>
)}


{/* Mobile Devices */}
{form.category === "Mobile Devices" && (
  <>
    <label>Sub-Category</label>

    <select
      name="subCategory"
      value={form.subCategory}
      onChange={handleChange}
      required
    >
      <option value="">Select Sub-Category</option>
      <option value="Smartphone">Smartphone</option>
      <option value="Tablet">Tablet</option>
      <option value="Feature Phone">Feature Phone</option>
      <option value="Smartwatch">Smartwatch</option>
      <option value="Other">Other</option>
    </select>
  </>
)}


{/* Home Entertainment */}
{form.category === "Home Entertainment" && (
  <>
    <label>Sub-Category</label>

    <select
      name="subCategory"
      value={form.subCategory}
      onChange={handleChange}
      required
    >
      <option value="">Select Sub-Category</option>
      <option value="Smart TV">Smart TV</option>
      <option value="LED TV">LED TV</option>
      <option value="OLED TV">OLED TV</option>
      <option value="Soundbar">Soundbar</option>
      <option value="Speaker">Speaker</option>
      <option value="Gaming Console">Gaming Console</option>
      <option value="Other">Other</option>
    </select>
  </>
)}


{/* Home Appliances */}
{form.category === "Home Appliances" && (
  <>
    <label>Sub-Category</label>

    <select
      name="subCategory"
      value={form.subCategory}
      onChange={handleChange}
      required
    >
      <option value="">Select Sub-Category</option>
      <option value="Refrigerator">Refrigerator</option>
      <option value="Washing Machine">Washing Machine</option>
      <option value="Air Conditioner">Air Conditioner</option>
      <option value="Microwave">Microwave</option>
      <option value="Dishwasher">Dishwasher</option>
      <option value="Other">Other</option>
    </select>
  </>
)}


{/* Vehicles */}
{form.category === "Vehicles" && (
  <>
    <label>Sub-Category</label>

    <select
      name="subCategory"
      value={form.subCategory}
      onChange={handleChange}
      required
    >
      <option value="">Select Sub-Category</option>
      <option value="Car">Car</option>
      <option value="Motorcycle">Motorcycle</option>
      <option value="Scooter">Scooter</option>
      <option value="Bicycle">Bicycle</option>
      <option value="EV Car">EV Car</option>
      <option value="EV Motorcycle/Scooter">
        EV Motorcycle/Scooter
      </option>
      <option value="Other">Other</option>
    </select>
  </>
)}


{/* Other Category / Sub-Category */}
{(form.category === "Other" || form.subCategory === "Other") && (
  <>
    <label>Specify Product Type</label>

    <input
      type="text"
      name="otherCategory"
      placeholder="Enter what exactly it is"
      value={form.otherCategory}
      onChange={handleChange}
      required
    />
  </>
)}
                <label>Purchase Date</label>
                <input
                  type="date"
                  name="purchaseDate"
                  value={form.purchaseDate}
                  onChange={handleChange}
                  required
                />

                <label>Warranty End Date</label>
                <input
                  type="date"
                  name="warrantyEnd"
                  value={form.warrantyEnd}
                  onChange={handleChange}
                  required
                />

                <div className="form-buttons">

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-btn"
                  >
                    {editingId ? "Update Product" : "Save Product"}
                  </button>

                </div>

              </form>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}

export default App;