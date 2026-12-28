function addRecipe(){
    $.ajax({
        type:"POST",
        url: "/myrecipes/add_recipe/",
        data: JSON.stringify({ "title": document.getElementById("new_recipe").value }),
        dataType:"json",
        async: true,
        success: function(recipe){
            const elem = document.getElementById("no_recipes");
            if(elem){ elem.remove(); }
            addRecipeToTable(recipe);
        }
    });
}

function addIngredient(event){
    const button = event.currentTarget;
    parent_elem = $(button).parent().parent();
    title = parent_elem.find("#title")[0].innerText;

    const modal = document.getElementById("ingredientModal");
    modal.showModal();

    document.getElementById("closeModalBtn").addEventListener("click", () => {
        modal.close();
    });

    document.getElementById("saveIngredientBtn").addEventListener("click", () => {
        const ingredient = document.getElementById("ingredientName").value;
        const amount = document.getElementById("amount").value;

        if (ingredient.trim() === "") {
            alert("Por favor introduce un ingrediente!");
            return;
        }
        if (amount.trim() === "") {
            alert("Por favor introduce una cantidad!");
            return;
        }

        $.ajax({
            type:"POST",
            url: "/myrecipes/add_ingredient/",
            data: JSON.stringify({ "recipe": title, "name": ingredient, "amount": amount }),
            dataType:"json",
            async: true,
            success: function(recipe){
                const elem = document.getElementById("no_ingredients");
                if(elem){ elem.remove(); }
                addIngredientToRecipe(recipe);
            }
        });

        document.getElementById("ingredientName").value = "";
        document.getElementById("amount").value = "";
    });
}


$.ajax({
    type:"GET",
    url: "/myrecipes/get_recipes/",
    dataType:"json",
    async: true,
    success: function(recipes){
        if (typeof recipes !== 'undefined' && recipes.length > 0){
            for(const recipe of recipes){
                addRecipeToTable(recipe);

                $.ajax({
                    type:"GET",
                    url: "/myrecipes/get_ingredients/",
                    data: JSON.stringify({ "recipe": recipe["id"] }),
                    dataType:"json",
                    async: true,
                    success: function(ingredients){
                        if (typeof ingredients !== 'undefined' && ingredients.length > 0){
                            const tr = document.getElementById(recipe["id"]);
                            const content = $(tr).find("#content")[0];
                            const ul = document.createElement("ul");
                            content.appendChild(ul);

                            for(const ingredient of ingredients){
                                addIngredientToRecipe(ingredient);
                            }
                        }
                        else{
                            const p = document.createElement("p");
                            p.id = "no_ingredient";
                            p.innerText = "No ingredient yet";
                            const tr = document.getElementById(recipe["id"]);
                            const content = $(tr).find("#content")[0];
                            content.appendChild(p);
                        }
                    }
                });

            }
        }
        else{
            const p = document.createElement("p");
            p.id = "no_recipes";
            p.innerText = "No recipes yet";
            document.getElementById("my-recipes").appendChild(p);
        }
    }
});


function addRecipeToTable(recipe){
    const tr = document.createElement("tr");
    const td1 = document.createElement("td");
    const td2 = document.createElement("td");
    const title = document.createElement("p");
    const bold_title = document.createElement("b");
    const content = document.createElement("ol");
    const button = document.createElement("button");

    tr.id = recipe["id"];

    bold_title.id = "title";
    bold_title.innerText = recipe["title"];

    content.id = "content";

    td2.classList.add("checkboxcol")
    button.innerText = "Agregar ingrediente";
    button.classList.add("tiny-button");
    button.addEventListener("click", addIngredient);

    document.getElementById("my-recipes").appendChild(tr);
    tr.appendChild(td1);
    td1.appendChild(title);
    title.appendChild(bold_title)
    title.appendChild(content);
    tr.appendChild(td2);
    td2.appendChild(button);
}


function removeRecipe(recipeId){
    const checkbox = document.getElementById("checkbox"+recipeId);
    if(checkbox){
        if(checkbox.checked){
            $.ajax({
                type:"POST",
                url: "/myrecipes/remove_recipe/",
                data: JSON.stringify({ "id": recipeId }),
                dataType:"json",
                async: true,
                success: function(recipe){
                    removeRecipeFromTable();
                }
            });
        }
    }
}


function removeRecipeFromTable(){
    var checkedBoxes = document.querySelectorAll('input[name=recipe_checkbox]:checked');
    checkedBoxes[0].parentNode.parentNode.remove();
}

function addIngredientToRecipe(ingredient){
    const tr = document.getElementById(ingredient.recipe);
    const content = $(tr).find("#content")[0];
    const ul = $(content).find("ul")[0];

    const li = document.createElement("li");
    const button = document.createElement("button");
    li.classList.add("ingredient_list");
    li.id = ingredient.recipe+"_"+ingredient.id;

    li.textContent = `${ingredient.name}: ${ingredient.amount}`;
    ul.appendChild(li);

    button.innerText = "Eliminar ingrediente";
    button.classList.add("tiny-button");
    button.addEventListener("click", deleteIngredient);
    li.appendChild(button);
}


function deleteIngredient(event){
    const button = event.currentTarget;
    parent_elem = $(button).parent()[0];
    ingredientId = parent_elem.id.split("_")[1];

    $.ajax({
        type:"POST",
        url: "/myrecipes/remove_ingredient/",
        data: JSON.stringify({ "id": ingredientId }),
        dataType:"json",
        async: true,
        success: function(ingredient){
            console.log(ingredient)
            li = document.getElementById(ingredient.recipe+"_"+ingredient.id);
            li.remove();
        }
    });
}