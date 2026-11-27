<?php

require __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use MongoDB\Client;

date_default_timezone_set("Asia/Kolkata");

// Load .env
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

try {

    // Connect to MongoDB
    $client = new Client("mongodb://127.0.0.1:27017");

    $db = $client->Warranty_tracker;

    $products = $db->products;
    $users = $db->users;
    $reminders = $db->reminders;

    $today = new DateTime("today");

    foreach ($products->find() as $product) {

        $warrantyEnd = $product["warrantyEnd"] ?? "";
        $userId = $product["userId"] ?? "";

        if (!$warrantyEnd || !$userId) {
            continue;
        }

        // Convert warranty date
        $expiryDate = new DateTime($warrantyEnd);

        // Calculate days remaining
        $difference = $today->diff($expiryDate);
        $daysLeft = (int)$difference->format("%r%a");

        // Only send on these three days
        if (!in_array($daysLeft, [30, 7, 0])) {
            continue;
        }

        // Find the user who owns the product
        $user = $users->findOne([
            "_id" => new MongoDB\BSON\ObjectId($userId)
        ]);

        if (!$user || empty($user["email"])) {
            continue;
        }

        $productName = $product["productName"] ?? "Your product";

        // Reminder type
        if ($daysLeft === 30) {
            $reminderType = "30_days";
            $subject = "Warranty expires in 30 days";
            $message = "
                <h2>Warranty Reminder</h2>
                <p>Your warranty for <strong>$productName</strong> expires in <strong>30 days</strong>.</p>
                <p>Warranty expiry date: <strong>$warrantyEnd</strong></p>
                <p>Digital Warranty Tracker</p>
            ";
        } elseif ($daysLeft === 7) {
            $reminderType = "7_days";
            $subject = "Warranty expires in 7 days";
            $message = "
                <h2>Warranty Reminder</h2>
                <p>Your warranty for <strong>$productName</strong> expires in <strong>7 days</strong>.</p>
                <p>Warranty expiry date: <strong>$warrantyEnd</strong></p>
                <p>Digital Warranty Tracker</p>
            ";
        } else {
            $reminderType = "expiry";
            $subject = "Warranty expires today";
            $message = "
                <h2>Warranty Expiry Alert</h2>
                <p>The warranty for <strong>$productName</strong> expires <strong>today</strong>.</p>
                <p>Warranty expiry date: <strong>$warrantyEnd</strong></p>
                <p>Digital Warranty Tracker</p>
            ";
        }

        // Prevent duplicate emails
        $alreadySent = $reminders->findOne([
            "productId" => (string)$product["_id"],
            "reminderType" => $reminderType,
            "warrantyEnd" => $warrantyEnd
        ]);

        if ($alreadySent) {
            continue;
        }

        // Send email
        $mail = new PHPMailer(true);

        try {

            $mail->isSMTP();
            $mail->Host = $_ENV["SMTP_HOST"];
            $mail->SMTPAuth = true;
            $mail->Username = $_ENV["SMTP_USERNAME"];
            $mail->Password = $_ENV["SMTP_PASSWORD"];
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = $_ENV["SMTP_PORT"];

            $mail->setFrom(
                $_ENV["SMTP_USERNAME"],
                "Digital Warranty Tracker"
            );

            $mail->addAddress($user["email"]);

            $mail->isHTML(true);
            $mail->Subject = $subject;
            $mail->Body = $message;

            $mail->send();

            // Record that this reminder was sent
            $reminders->insertOne([
                "productId" => (string)$product["_id"],
                "userId" => $userId,
                "reminderType" => $reminderType,
                "warrantyEnd" => $warrantyEnd,
                "sentAt" => new MongoDB\BSON\UTCDateTime()
            ]);

            echo "Reminder sent for: $productName\n";

        } catch (Exception $e) {

            echo "Email failed for $productName: ";
            echo $mail->ErrorInfo . "\n";
        }
    }

    echo "Reminder check completed.";

} catch (Exception $e) {

    echo "Reminder checker failed: ";
    echo $e->getMessage();
}