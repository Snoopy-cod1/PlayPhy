import logging
import threading

class LoggerSingleton:
    _instance = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._setup_logger()
        return cls._instance
    
    def _setup_logger(self):
        self.logger = logging.getLogger('physics_game')
        self.logger.setLevel(logging.INFO)
    
    def info(self, message):
        self.logger.info(message)
        print(f"[INFO] {message}")
    
    def warning(self, message):
        self.logger.warning(message)
        print(f"[WARNING] {message}")
    
    def error(self, message):
        self.logger.error(message)
        print(f"[ERROR] {message}")

# Глобальный доступ
logger = LoggerSingleton()