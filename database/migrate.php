<?php
// Database migration tool
require_once '../backend/includes/config.php';
require_once '../backend/includes/database.php';

echo "<h1>FindMe Database Migration Tool</h1>";

try {
    $database = new Database();
    $db = $database->getConnection();
    
    echo "✅ Database connection successful!<br><br>";
    
    // Get all migration files
    $migrationsDir = __DIR__ . '/migrations/';
    $migrationFiles = glob($migrationsDir . '*.sql');
    sort($migrationFiles);
    
    // Check if migrations table exists
    $migrationsTable = $db->query("SHOW TABLES LIKE 'migrations'")->rowCount();
    
    if ($migrationsTable === 0) {
        echo "Creating migrations table...<br>";
        $db->exec("CREATE TABLE migrations (
            id INT PRIMARY KEY AUTO_INCREMENT,
            migration_name VARCHAR(255) NOT NULL,
            batch INT NOT NULL,
            executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");
        echo "✅ Migrations table created!<br><br>";
    }
    
    // Get already executed migrations
    $executedMigrations = $db->query("SELECT migration_name FROM migrations")->fetchAll(PDO::FETCH_COLUMN);
    
    $batch = $db->query("SELECT MAX(batch) as max_batch FROM migrations")->fetch()['max_batch'] ?? 0;
    $batch++;
    
    $executedCount = 0;
    
    foreach ($migrationFiles as $migrationFile) {
        $migrationName = basename($migrationFile);
        
        if (in_array($migrationName, $executedMigrations)) {
            echo "⏩ Skipping already executed migration: $migrationName<br>";
            continue;
        }
        
        echo "🚀 Executing migration: $migrationName<br>";
        
        // Read and execute migration SQL
        $sql = file_get_contents($migrationFile);
        $db->exec($sql);
        
        // Record migration
        $stmt = $db->prepare("INSERT INTO migrations (migration_name, batch) VALUES (?, ?)");
        $stmt->execute([$migrationName, $batch]);
        
        echo "✅ Executed: $migrationName<br>";
        $executedCount++;
    }
    
    if ($executedCount === 0) {
        echo "<br>🎉 All migrations are already up to date!<br>";
    } else {
        echo "<br>🎉 Successfully executed $executedCount migration(s)!<br>";
    }
    
    echo "<br><a href='../frontend/index.html'>Go to Application</a>";
    
} catch (PDOException $e) {
    echo "❌ Migration failed: " . $e->getMessage();
    echo "<br>Error details: " . $e->getMessage();
}
?>