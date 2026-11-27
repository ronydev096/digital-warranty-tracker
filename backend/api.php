<?php
require __DIR__ . '/vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle browser preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once __DIR__ . "/vendor/autoload.php";

try {

    // Connect to MongoDB
    $client = new MongoDB\Client("mongodb://127.0.0.1:27017");

    // Select database and collection
    $db = $client->Warranty_tracker;
    $collection = $db->products;

// =========================
// VIEW DOCUMENT
// =========================

if ($_SERVER["REQUEST_METHOD"] === "GET" && isset($_GET["file"])) {

    $fileName = basename($_GET["file"]);
    $filePath = __DIR__ . "/uploads/" . $fileName;

    if (!file_exists($filePath)) {
        http_response_code(404);
        echo "File not found";
        exit;
    }

    $fileInfo = pathinfo($filePath);
    $extension = strtolower($fileInfo["extension"]);

    $contentTypes = [
        "pdf" => "application/pdf",
        "jpg" => "image/jpeg",
        "jpeg" => "image/jpeg",
        "png" => "image/png"
    ];

    if (!isset($contentTypes[$extension])) {
        http_response_code(400);
        echo "Unsupported file type";
        exit;
    }

    header("Content-Type: " . $contentTypes[$extension]);
    header("Content-Disposition: inline; filename=\"" . basename($filePath) . "\"");

    readfile($filePath);
    exit;
}

// =========================
// GET DOCUMENTS
// =========================

if ($_SERVER["REQUEST_METHOD"] === "GET" && isset($_GET["documents"])) {

    $userId = $_GET["userId"] ?? "";

    $documents = [];

    foreach ($db->documents->find(["userId" => $userId]) as $document) {

       $documents[] = [
    "id" => (string) $document["_id"],
    "originalName" => $document["originalName"],
    "fileName" => $document["fileName"],
    "fileType" => $document["fileType"],
    "productId" => $document["productId"] ?? ""
];
    }

    echo json_encode([
        "success" => true,
        "documents" => $documents
    ]);

    exit;
}
    // =========================
    // GET PRODUCTS
    // =========================

    if ($_SERVER["REQUEST_METHOD"] === "GET") {

        $userId = $_GET["userId"] ?? "";

        $products = [];

        foreach ($collection->find(["userId" => $userId]) as $product) {

            $products[] = [
                "id" => (string) $product["_id"],
                "productName" => $product["productName"],
                "category" => $product["category"],
                "purchaseDate" => $product["purchaseDate"],
                "warrantyEnd" => $product["warrantyEnd"]
            ];
        }

        echo json_encode([
            "success" => true,
            "products" => $products
        ]);

        exit;
    }

// =========================
// ADD PRODUCT
// =========================

if ($_SERVER["REQUEST_METHOD"] === "POST") {

// =========================
// LOGIN USER
// =========================

if (isset($_GET["login"])) {

    $input = json_decode(file_get_contents("php://input"), true);

    $email = trim($input["email"] ?? "");
    $password = $input["password"] ?? "";

    if ($email === "" || $password === "") {

        echo json_encode([
            "success" => false,
            "message" => "Email and password are required"
        ]);

        exit;
    }

    $users = $db->users;

    $user = $users->findOne([
        "email" => $email
    ]);

    if (!$user) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password"
        ]);

        exit;
    }

    if (!password_verify($password, $user["password"])) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password"
        ]);

        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "Login successful",
        "user" => [
            "id" => (string) $user["_id"],
            "name" => $user["name"],
            "email" => $user["email"]
        ]
    ]);

    exit;
}

    // =========================
    // REGISTER USER
    // =========================

    if (isset($_GET["register"])) {

        $input = json_decode(file_get_contents("php://input"), true);

        $name = trim($input["name"] ?? "");
        $email = trim($input["email"] ?? "");
        $password = $input["password"] ?? "";

        if ($name === "" || $email === "" || $password === "") {

            echo json_encode([
                "success" => false,
                "message" => "All fields are required"
            ]);

            exit;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

            echo json_encode([
                "success" => false,
                "message" => "Invalid email address"
            ]);

            exit;
        }

        if (strlen($password) < 6) {

            echo json_encode([
                "success" => false,
                "message" => "Password must be at least 6 characters"
            ]);

            exit;
        }

        $users = $db->users;

        $existingUser = $users->findOne([
            "email" => $email
        ]);

        if ($existingUser) {

            echo json_encode([
                "success" => false,
                "message" => "Email is already registered"
            ]);

            exit;
        }

        $user = [
            "name" => $name,
            "email" => $email,
            "password" => password_hash($password, PASSWORD_DEFAULT),
            "createdAt" => new MongoDB\BSON\UTCDateTime()
        ];

        $result = $users->insertOne($user);

        echo json_encode([
    "success" => true,
    "message" => "Registration successful",
    "user" => [
        "id" => (string) $result->getInsertedId(),
        "name" => $name,
        "email" => $email
    ]
]);

        exit;
    }


    // =========================
    // DOCUMENT UPLOAD
    // =========================

    if (isset($_FILES["document"])) {

        $file = $_FILES["document"];

        if ($file["error"] !== UPLOAD_ERR_OK) {
            echo json_encode([
                "success" => false,
                "message" => "File upload failed"
            ]);
            exit;
        }

        $allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!in_array($file["type"], $allowedTypes)) {
            echo json_encode([
                "success" => false,
                "message" => "Only PDF, JPG, JPEG and PNG files are allowed"
            ]);
            exit;
        }

        $fileName = time() . "_" . basename($file["name"]);

        $uploadPath = __DIR__ . "/uploads/" . $fileName;

       if (move_uploaded_file($file["tmp_name"], $uploadPath)) {

    // Save document information in MongoDB
    $documents = $db->documents;

    $document = [
    "originalName" => $file["name"],
    "fileName" => $fileName,
    "fileType" => $file["type"],
    "productId" => $_POST["productId"] ?? "",
    "userId" => $_POST["userId"] ?? "",
    "uploadedAt" => new MongoDB\BSON\UTCDateTime()
];

    $result = $documents->insertOne($document);

    echo json_encode([
        "success" => true,
        "message" => "Document uploaded successfully",
        "fileName" => $fileName,
        "documentId" => (string) $result->getInsertedId()
    ]);

} else {

            echo json_encode([
                "success" => false,
                "message" => "Could not save the uploaded file"
            ]);
        }

        exit;
    }


    // =========================
    // ADD PRODUCT
    // =========================

    $input = json_decode(file_get_contents("php://input"), true);

    if (!$input) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid JSON data"
        ]);
        exit;
    }

    $product = [
        "productName" => $input["productName"] ?? "",
        "category" => $input["category"] ?? "",
        "purchaseDate" => $input["purchaseDate"] ?? "",
        "warrantyEnd" => $input["warrantyEnd"] ?? "",
        "userId" => $input["userId"],
        "createdAt" => new MongoDB\BSON\UTCDateTime()
    ];

    $result = $collection->insertOne($product);

    $product["id"] = (string) $result->getInsertedId();

    echo json_encode([
        "success" => true,
        "message" => "Product added successfully",
        "product" => $product
    ]);

    exit;
}

    // =========================
    // UPDATE PRODUCT
    // =========================

    if ($_SERVER["REQUEST_METHOD"] === "PUT") {

        $input = json_decode(file_get_contents("php://input"), true);

        if (!$input || empty($input["id"])) {
            echo json_encode([
                "success" => false,
                "message" => "Product ID is required"
            ]);
            exit;
        }

        $id = new MongoDB\BSON\ObjectId($input["id"]);

        $updateData = [
            "productName" => $input["productName"] ?? "",
            "category" => $input["category"] ?? "",
            "purchaseDate" => $input["purchaseDate"] ?? "",
            "warrantyEnd" => $input["warrantyEnd"] ?? ""
        ];
$userId = $input["userId"] ?? "";

$result = $collection->updateOne(
    [
        "_id" => $id,
        "userId" => $userId
    ],
    ['$set' => $updateData]
);

        if ($result->getMatchedCount() > 0) {

            echo json_encode([
                "success" => true,
                "message" => "Product updated successfully"
            ]);

        } else {

            echo json_encode([
                "success" => false,
                "message" => "Product not found or no changes made"
            ]);
        }

        exit;
    }

// =========================
// DELETE DOCUMENT
// =========================

if ($_SERVER["REQUEST_METHOD"] === "DELETE" && isset($_GET["document"])) {

    $documentId = $_GET["document"];
    $userId = $_GET["userId"] ?? "";

    try {

        $documents = $db->documents;

     $document = $documents->findOne([
            "_id" => new MongoDB\BSON\ObjectId($documentId),
            "userId" => $userId
        ]);

        if (!$document) {
            echo json_encode([
                "success" => false,
                "message" => "Document not found"
            ]);
            exit;
        }

        $filePath = __DIR__ . "/uploads/" . $document["fileName"];

        if (file_exists($filePath)) {
            unlink($filePath);
        }

        $result = $documents->deleteOne([
            "_id" => new MongoDB\BSON\ObjectId($documentId),
            "userId" => $userId
        ]);

        if ($result->getDeletedCount() > 0) {

            echo json_encode([
                "success" => true,
                "message" => "Document deleted successfully"
            ]);

        } else {

            echo json_encode([
                "success" => false,
                "message" => "Could not delete document"
            ]);
        }

    } catch (Exception $e) {

        echo json_encode([
            "success" => false,
            "message" => "Document deletion failed",
            "error" => $e->getMessage()
        ]);
    }

    exit;
}

// =========================
// DELETE PRODUCT
// =========================

if ($_SERVER["REQUEST_METHOD"] === "DELETE" && !isset($_GET["document"])) {

    $input = json_decode(file_get_contents("php://input"), true);

    $productId = $input["id"] ?? "";
    $userId = $input["userId"] ?? "";

    if (!$productId || !$userId) {
        echo json_encode([
            "success" => false,
            "message" => "Product ID and user ID are required"
        ]);
        exit;
    }

    try {

        $result = $collection->deleteOne([
            "_id" => new MongoDB\BSON\ObjectId($productId),
            "userId" => $userId
        ]);

        if ($result->getDeletedCount() > 0) {

            echo json_encode([
                "success" => true,
                "message" => "Product deleted successfully"
            ]);

        } else {

            echo json_encode([
                "success" => false,
                "message" => "Product not found or does not belong to this user"
            ]);
        }

    } catch (Exception $e) {

        echo json_encode([
            "success" => false,
            "message" => "Product deletion failed",
            "error" => $e->getMessage()
        ]);
    }

    exit;
}

    // =========================
    // METHOD NOT ALLOWED
    // =========================

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);


} catch (Exception $e) {

    echo json_encode([
        "success" => false,
        "message" => "MongoDB error",
        "error" => $e->getMessage()
    ]);
}

?>