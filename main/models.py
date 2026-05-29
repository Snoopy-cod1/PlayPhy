from django.db import models

class Scenario(models.Model):
    title = models.CharField(max_length=200, verbose_name="Название")
    description = models.TextField(verbose_name="Описание")
    url = models.CharField(max_length=100, verbose_name="Ссылка")
    icon = models.CharField(max_length=10, default="🔬", verbose_name="Иконка")
    order = models.IntegerField(default=0, verbose_name="Порядок")
    
    def __str__(self):
        return self.title
    
    class Meta:
        ordering = ['order']
        verbose_name = "Сценарий"
        verbose_name_plural = "Сценарии"