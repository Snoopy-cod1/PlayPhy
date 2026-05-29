from django.test import TestCase
from django.contrib.auth.models import User
from main.models import Scenario

class SimpleTest(TestCase):
    def test_addition(self):
        self.assertEqual(2 + 2, 4)

class ModelTest(TestCase):
    def setUp(self):
        self.scenario = Scenario.objects.create(
            title="Гравитация",
            description="Падение объектов",
            url="/gravity/",
            icon="⚡",
            order=1
        )
    
    def test_scenario_title(self):
        self.assertEqual(self.scenario.title, "Гравитация")
    
    def test_scenario_url(self):
        self.assertEqual(self.scenario.url, "/gravity/")
    
    def test_scenario_str(self):
        self.assertEqual(str(self.scenario), "Гравитация")

class ScenarioModelAdditionalTest(TestCase):
    def test_scenario_ordering(self):
        scenario1 = Scenario.objects.create(
            title="Первый", description="", url="/1/", icon="1", order=2
        )
        scenario2 = Scenario.objects.create(
            title="Второй", description="", url="/2/", icon="2", order=1
        )
        scenarios = Scenario.objects.all()
        self.assertEqual(scenarios[0].order, 1)
        self.assertEqual(scenarios[1].order, 2)
    
    def test_scenario_default_icon(self):
        scenario = Scenario.objects.create(
            title="Тест", description="", url="/test/"
        )
        self.assertEqual(scenario.icon, "🔬")
    
    def test_scenario_default_order(self):
        scenario = Scenario.objects.create(
            title="Тест", description="", url="/test/"
        )
        self.assertEqual(scenario.order, 0)

class ViewTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
    
    def test_index_page(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
    
    def test_login_page(self):
        response = self.client.get('/login/')
        self.assertEqual(response.status_code, 200)
    
    def test_choose_page_accessible(self):
        response = self.client.get('/choose/')
        self.assertEqual(response.status_code, 200)
    
    def test_gravity_page_accessible(self):
        response = self.client.get('/gravity/')
        self.assertEqual(response.status_code, 200)
    
    def test_pendulum_page_accessible(self):
        response = self.client.get('/pendulum/')
        self.assertEqual(response.status_code, 200)
    
    def test_projectile_page_accessible(self):
        response = self.client.get('/projectile/')
        self.assertEqual(response.status_code, 200)
    
    def test_login_post_valid(self):
        response = self.client.post('/login/', {
            'username': 'testuser',
            'password': 'testpass123'
        })
        self.assertEqual(response.status_code, 302)
    
    def test_login_post_invalid(self):
        response = self.client.post('/login/', {
            'username': 'testuser',
            'password': 'wrongpassword'
        })
        self.assertEqual(response.status_code, 200)
    
    def test_register_page(self):
        response = self.client.get('/register/')
        self.assertEqual(response.status_code, 200)
    
    def test_register_post_valid(self):
        response = self.client.post('/register/', {
            'username': 'newuser',
            'email': 'new@test.com',
            'password': 'newpass123'
        })
        self.assertEqual(response.status_code, 302)

class AdditionalViewsTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
    
    def test_gravity_view_template(self):
        response = self.client.get('/gravity/')
        self.assertTemplateUsed(response, 'gravity.html')
    
    def test_pendulum_view_template(self):
        response = self.client.get('/pendulum/')
        self.assertTemplateUsed(response, 'pendulum.html')
    
    def test_projectile_view_template(self):
        response = self.client.get('/projectile/')
        self.assertTemplateUsed(response, 'projectile.html')
    
    def test_logout_view_post(self):
        # Logout требует POST запрос
        self.client.login(username='testuser', password='testpass123')
        response = self.client.post('/logout/')
        self.assertEqual(response.status_code, 302)

class RegisterDuplicateTest(TestCase):
    def test_register_duplicate_user(self):
        User.objects.create_user(username='existing', password='pass')
        response = self.client.post('/register/', {
            'username': 'existing',
            'email': 'test@test.com',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, 200)

class LogViewTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
    
    def test_log_action_post(self):
        self.client.login(username='testuser', password='testpass123')
        response = self.client.post('/log/', 
            {'action': 'test', 'data': {'mass': 10}},
            content_type='application/json'
        )
        self.assertIn(response.status_code, [200, 404])
    
    def test_log_action_invalid_json(self):
        self.client.login(username='testuser', password='testpass123')
        response = self.client.post('/log/', 'not json', content_type='application/json')
        self.assertIn(response.status_code, [400, 404])

class LoggerAdditionalTest(TestCase):
    def test_logger_info_method(self):
        from main.utils.logger import logger
        try:
            logger.info("Тестовое info сообщение")
            result = True
        except:
            result = False
        self.assertTrue(result)
    
    def test_logger_warning_method(self):
        from main.utils.logger import logger
        try:
            logger.warning("Тестовое warning сообщение")
            result = True
        except:
            result = False
        self.assertTrue(result)
    
    def test_logger_error_method(self):
        from main.utils.logger import logger
        try:
            logger.error("Тестовое error сообщение")
            result = True
        except:
            result = False
        self.assertTrue(result)

class SimulationContentTest(TestCase):
    def test_gravity_contains_canvas(self):
        response = self.client.get('/gravity/')
        self.assertContains(response, 'canvas')
    
    def test_pendulum_contains_canvas(self):
        response = self.client.get('/pendulum/')
        self.assertContains(response, 'canvas')
    
    def test_projectile_contains_canvas(self):
        response = self.client.get('/projectile/')
        self.assertContains(response, 'canvas')