from django.db import models
from django.views import generic

class Recipe(models.Model):
    title = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Ingredient(models.Model):
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE,
            related_name="ingredients", db_index=True)
    name = models.CharField(max_length=200)
    amount = models.IntegerField()

    def __str__(self):
        return self.name + " (" + str(self.amount) + ")"