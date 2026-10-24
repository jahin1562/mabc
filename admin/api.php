<?php
header('Content-Type: application/json');
require '../db.php';

$method = $_SERVER['REQUEST_METHOD'];
$table = isset($_GET['table']) ? $_GET['table'] : '';

$allowed_tables = [
    'notices', 'slides', 'events', 'books', 
    'members', 'gallery', 'wishes', 'guest_users',
    'questions', 'answers', 'quiz_questions', 'quiz_results'
];

if (!empty($table) && !in_array($table, $allowed_tables)) {
    echo json_encode(["error" => "Invalid table"]);
    exit;
}

// POST: Data Add/Update
if ($method == 'POST') {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data) { echo json_encode(["error" => "No data provided"]); exit; }

    // --- স্পেশাল লজিক: quiz_results এর জন্য ---
    if ($table === 'quiz_results' && isset($data['member_id'])) {
        $member_id = intval($data['member_id']);
        $check = $conn->query("SELECT id FROM `quiz_results` WHERE member_id = $member_id");
        
        if ($check && $check->num_rows > 0) {
            $row = $check->fetch_assoc();
            $existing_id = $row['id'];
            $update_fields = [];
            foreach ($data as $key => $val) {
                if ($key == 'id') continue;
                $escaped_val = $conn->real_escape_string($val);
                $update_fields[] = "`$key` = '$escaped_val'";
            }
            $sql = "UPDATE `quiz_results` SET " . implode(", ", $update_fields) . " WHERE id = $existing_id";
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["success" => true, "action" => "updated"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
            exit;
        }
    }

    // --- সাধারণ ডাটা ইনসার্ট/আপডেট লজিক ---
    $id = isset($data['id']) ? intval($data['id']) : 0;
    unset($data['id']);

    $columns = []; $values = []; $update_fields = [];
    foreach ($data as $key => $val) {
        if ($key === 'password' && empty($val)) continue;
        
        // ইমেজ হ্যান্ডলিং
        if (is_string($val) && strpos($val, 'data:image/') === 0) {
            $image_parts = explode(";base64,", $val);
            $image_type = explode("image/", $image_parts[0])[1] ?? 'jpg';
            $file_name = uniqid() . '.' . $image_type;
            file_put_contents('../uploads/' . $file_name, base64_decode($image_parts[1]));
            $val = 'uploads/' . $file_name; 
        }

        $escaped_val = $conn->real_escape_string($val);
        $columns[] = "`$key`";
        $values[] = "'$escaped_val'";
        $update_fields[] = "`$key` = '$escaped_val'";
    }

    if ($id > 0) {
        $sql = "UPDATE `$table` SET " . implode(", ", $update_fields) . " WHERE id = $id";
    } else {
        $sql = "INSERT INTO `$table` (" . implode(", ", $columns) . ") VALUES (" . implode(", ", $values) . ")";
    }

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["success" => true, "id" => ($id > 0 ? $id : $conn->insert_id)]);
    } else {
        echo json_encode(["error" => $conn->error]);
    }
}

// GET: Data Fetch
elseif ($method == 'GET') {
    $sql = "SELECT * FROM `$table` ORDER BY id DESC"; 
    
    $where = [];
    if (isset($_GET['member_id'])) $where[] = "member_id = " . intval($_GET['member_id']);
    if (isset($_GET['question_id'])) $where[] = "question_id = " . intval($_GET['question_id']);
    
    if (count($where) > 0) {
        $sql = "SELECT * FROM `$table` WHERE " . implode(" AND ", $where) . " ORDER BY id DESC";
    }
    
    $result = $conn->query($sql);
    
    if (!$result) {
        echo json_encode(["error" => $conn->error]);
        exit;
    }

    $data = [];
    while($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    echo json_encode($data);
}

// DELETE: Data Delete
elseif ($method == 'DELETE') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id > 0) {
        $conn->query("DELETE FROM `$table` WHERE id = $id");
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["error" => "Invalid ID"]);
    }
}
$conn->close();
?>