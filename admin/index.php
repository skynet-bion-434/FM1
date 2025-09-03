<?php
session_start();
require_once '../backend/includes/auth.php';
require_once '../backend/includes/database.php';

$auth = new Auth();
if (!$auth->checkAuth() || $_SESSION['user_role'] !== 'admin') {
    header('Location: ../frontend/index.html');
    exit();
}

$db = (new Database())->getConnection();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel - FindMe</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="../frontend/css/style.css">
    <style>
        .admin-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        .admin-header {
            background: linear-gradient(135deg, #4a6cf7, #6a11cb);
            color: white;
            padding: 2rem;
            border-radius: 10px;
            margin-bottom: 2rem;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 2rem;
        }
        .stat-card {
            background: white;
            padding: 1.5rem;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            text-align: center;
        }
        .stat-number {
            font-size: 2.5rem;
            font-weight: bold;
            color: #4a6cf7;
            margin: 0.5rem 0;
        }
        .admin-section {
            background: white;
            padding: 1.5rem;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            margin-bottom: 2rem;
        }
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1rem;
        }
        .table th, .table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #eee;
        }
        .table th {
            background: #f8f9fa;
            font-weight: 600;
        }
        .btn-sm {
            padding: 0.25rem 0.5rem;
            font-size: 0.875rem;
        }
        .status-active { color: #28a745; }
        .status-inactive { color: #6c757d; }
        .status-suspended { color: #dc3545; }
    </style>
</head>
<body>
    <div class="admin-container">
        <div class="admin-header">
            <h1><i class="fas fa-cog"></i> Admin Panel</h1>
            <p>Manage FindMe Application</p>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <i class="fas fa-users fa-2x"></i>
                <h3>Total Users</h3>
                <div class="stat-number"><?php echo getTotalUsers($db); ?></div>
            </div>
            <div class="stat-card">
                <i class="fas fa-map-marker-alt fa-2x"></i>
                <h3>Total Locations</h3>
                <div class="stat-number"><?php echo getTotalLocations($db); ?></div>
            </div>
            <div class="stat-card">
                <i class="fas fa-camera fa-2x"></i>
                <h3>Total Memories</h3>
                <div class="stat-number"><?php echo getTotalMemories($db); ?></div>
            </div>
            <div class="stat-card">
                <i class="fas fa-heart fa-2x"></i>
                <h3>Active Sessions</h3>
                <div class="stat-number"><?php echo getActiveSessions($db); ?></div>
            </div>
        </div>

        <div class="admin-section">
            <h2><i class="fas fa-users"></i> User Management</h2>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php echo getUsersTable($db); ?>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="admin-section">
            <h2><i class="fas fa-chart-line"></i> System Statistics</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <i class="fas fa-database fa-2x"></i>
                    <h3>Database Size</h3>
                    <div class="stat-number"><?php echo getDatabaseSize($db); ?> MB</div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-upload fa-2x"></i>
                    <h3>Total Uploads</h3>
                    <div class="stat-number"><?php echo getTotalUploads(); ?></div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-search fa-2x"></i>
                    <h3>Today's Searches</h3>
                    <div class="stat-number"><?php echo getTodaysSearches($db); ?></div>
                </div>
            </div>
        </div>
    </div>

    <script src="../frontend/js/main.js"></script>
</body>
</html>

<?php
function getTotalUsers($db) {
    $stmt = $db->query("SELECT COUNT(*) as count FROM users");
    return $stmt->fetch()['count'];
}

function getTotalLocations($db) {
    $stmt = $db->query("SELECT COUNT(*) as count FROM locations");
    return $stmt->fetch()['count'];
}

function getTotalMemories($db) {
    $stmt = $db->query("SELECT COUNT(*) as count FROM memories");
    return $stmt->fetch()['count'];
}

function getActiveSessions($db) {
    $stmt = $db->query("SELECT COUNT(DISTINCT user_id) as count FROM room_occupancy WHERE status = 'active'");
    return $stmt->fetch()['count'];
}

function getUsersTable($db) {
    $stmt = $db->query("SELECT id, name, email, role, status FROM users ORDER BY created_at DESC LIMIT 10");
    $users = $stmt->fetchAll();
    
    $html = '';
    foreach ($users as $user) {
        $statusClass = 'status-' . $user['status'];
        $html .= "<tr>
            <td>{$user['id']}</td>
            <td>{$user['name']}</td>
            <td>{$user['email']}</td>
            <td>{$user['role']}</td>
            <td class='{$statusClass}'>" . ucfirst($user['status']) . "</td>
            <td>
                <button class='btn btn-sm btn-primary'>Edit</button>
                <button class='btn btn-sm btn-danger'>Delete</button>
            </td>
        </tr>";
    }
    return $html;
}

function getDatabaseSize($db) {
    $stmt = $db->query("SELECT ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) as size 
                       FROM information_schema.tables 
                       WHERE table_schema = 'findme_db'");
    return $stmt->fetch()['size'];
}

function getTotalUploads() {
    $imageDir = '../backend/uploads/images/';
    $avatarDir = '../backend/uploads/avatars/';
    
    $imageCount = count(glob($imageDir . '*'));
    $avatarCount = count(glob($avatarDir . '*'));
    
    return $imageCount + $avatarCount;
}

function getTodaysSearches($db) {
    $stmt = $db->query("SELECT COUNT(*) as count FROM search_history 
                       WHERE DATE(created_at) = CURDATE()");
    return $stmt->fetch()['count'];
}
?>