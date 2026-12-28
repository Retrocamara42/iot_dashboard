from json import loads as json_loads
from django.shortcuts import get_object_or_404
from django.views.generic.base import TemplateView
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Recipe, Ingredient
from .serializers import ApiRecipeSerializer, ApiIngredientSerializer

# Create your views here.
class RecipesView(TemplateView):
    """ RecipesView: Recipes view of app myrecipes """
    template_name = "myrecipes/myrecipes.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        return context


# API VIEWS
@api_view(["POST"])
def add_recipe(request):
    """ API endpoint to add a recipe """
    if request.method == "POST":
        print(request)
        print(request.POST)
        print(json_loads(list(dict(request.data).keys())[0]))
        serializer = ApiRecipeSerializer(data=json_loads(list(dict(request.data).keys())[0]))
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def get_recipes(request):
    """ API endpoint to add a recipe """
    if request.method == "GET":
        recipes = Recipe.objects.all()
        serializer = ApiRecipeSerializer(recipes, many=True)
        return Response(serializer.data)
    

@api_view(["POST"])
def remove_recipe(request):
    """ API endpoint to remove a recipe """
    if request.method == "POST":
        recipe = get_object_or_404(Recipe, id=json_loads(list(dict(request.data).keys())[0])["id"])
        serializer = ApiRecipeSerializer(recipe)
        recipe.delete()
        return Response(serializer.data, status=status.HTTP_200_OK)

    
@api_view(["POST"])
def add_ingredient(request):
    """ API endpoint to add an ingredient """
    if request.method == "POST":
        recipe = get_object_or_404(Recipe, title=json_loads(list(dict(request.data).keys())[0])["recipe"])
        ingredient = json_loads(list(dict(request.data).keys())[0])
        ingredient["recipe"] = recipe.pk
        serializer = ApiIngredientSerializer(data=ingredient)
        if serializer.is_valid():
            serializer.save(recipe=recipe)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    
@api_view(["GET"])
def get_ingredients(request):
    """ API endpoint to add a recipe """
    if request.method == "GET":
        recipe = get_object_or_404(Recipe, id=json_loads(list(dict(request.GET).keys())[0])["recipe"])
        ingredients = recipe.ingredients.all()
        serializer = ApiIngredientSerializer(ingredients, many=True)
        return Response(serializer.data)

    
@api_view(["POST"])
def remove_ingredient(request):
    """ API endpoint to remove an ingredient """
    if request.method == "POST":
        ingredient = get_object_or_404(Ingredient, id=json_loads(list(dict(request.data).keys())[0])["id"])
        serializer = ApiIngredientSerializer(ingredient)
        data = serializer.data
        ingredient.delete()
        return Response(data, status=status.HTTP_200_OK)
