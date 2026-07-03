module.exports = {
  apps : [{
    name   : "webcelseguros-app",
    script : "tsx",
    args   : "../server.ts",
    instances: "max",
    exec_mode: "cluster",
    env: {
      NODE_ENV: "development",
    },
    env_production: {
      NODE_ENV: "production",
      PORT: 3000
    },
    // Reinicia se usar mais de 1GB de memória
    max_memory_restart: '1G',
    // Logs
    error_file: "./logs/err.log",
    out_file: "./logs/out.log",
    log_date_format: "YYYY-MM-DD HH:mm Z"
  }]
}