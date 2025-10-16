let objINLocal = {
    '123460' : {
        drinkDisplayed : 'SPRITE',
        inStock : 22,
        price : 2,
        name : 'sprite'
    } ,

    '890867' : {
        inStock : 22,
        drinkDisplayed : 'PEPSI',
        price : 3,
        name : 'pepsi'
    } ,

    '233445' : {
        inStock : 22,
        price : 3 ,
        drinkDisplayed : 'MIRINDA',
        name : 'mirinda'
    },

    '076534' : {
        drinkDisplayed : 'FANTA',
        inStock : 24 ,
        price : 3,
        name : 'fanta'
    },

    '002341' : {
        drinkDisplayed : 'COCA',
        inStock : 20 ,
        price : 2,
        name : 'coca'
    }
}

localStorage.setItem('drinks' , JSON.stringify(objINLocal));
// so now we set the images and also the things in the storage

// populating the rows
const VendingRows = document.querySelectorAll(".vending-row"); // it is a place where we need to populate the pictures
const arrayOfRows = Array.from(VendingRows);
// arrayOfRows.forEach( item => {
//     console.log(item.innerHTML);
// }) so we can convert the html nodelist to array

// get the items from the local Storage
let DrinkObjects = JSON.parse(localStorage.getItem('drinks'));
console.log(DrinkObjects)
const arrayOfDrinkObj = Object.keys(DrinkObjects)
console.log(arrayOfDrinkObj)

// everytime the page refreshes u need to load the images
let RenderElements = () => {
    // console.log('Page is refreshed.')

    let i = 0; // to track the rows and the objects that will be filled  number of rows = number of drinks

    for (let i = 0 ; i < arrayOfDrinkObj.length ; i++){
        let rowCurrent = arrayOfRows[i];
        let drinkCurrent = DrinkObjects[arrayOfDrinkObj[i]]; // the whole info abt the drinks
        rowCurrent.innerHTML = '';

        console.log(drinkCurrent.inStock)

        let j = 0;
        while (j < drinkCurrent.inStock && j < 8){
            // means we will fill until the number of drinks but not more than 8 items per row
            rowCurrent.innerHTML += `
                <div class = "div-containing-drinks">
                    <div class = 'div-that-shows-drinks' id = ${drinkCurrent.name}>
                        ${drinkCurrent.drinkDisplayed}
                    </div>
                </div>
            `
            j++;
        }

        if (drinkCurrent.inStock === 0){
            rowCurrent.innerHTML = `<marquee>We are out of ${drinkCurrent.name}</marquee>`
            rowCurrent.style.width = '100%';
        }

    }
};

document.addEventListener('DOMContentLoaded' , RenderElements )

// so lets select items from the form
const form = document.getElementById("question-acceptor");
const InputElt = document.getElementById("question-displayer");

// so the form input will ask 3 things
// 1, item code -> checks if that item is available
// 2, item quantity -> checks if that quantity is available
// 3, money exchange -> give back the remaining change

// so first whenever u click a button u need to have it in the input
const Btns = document.querySelectorAll(".num-btn");
const BtnsArray = Array.from(Btns);
console.log(BtnsArray)

BtnsArray.forEach(
    btn => {
        btn.addEventListener('click' , (e) => {
            if (e.currentTarget.innerText !== 'Enter'){
                e.preventDefault()
                e.stopPropagation();
                let btnVal = e.currentTarget.innerText;
                InputElt.value += btnVal;
                // console.log(InputElt)
            }
        })
    }
)

let questionIndex = 0;

let arrayOfQuests = [
    "Enter the code of the item" ,
    "Enter the amount you want",
    "Enter the money"
]

let AnswersSubmitted = [];

InputElt.placeholder = arrayOfQuests[questionIndex];
const communicationDiv = document.getElementById("INfo-from-inner-side");

// main function for handling the purchase steps
let PaymentStarter = (e) => {
    e.preventDefault();
    let answerGiven = InputElt.value.trim();

    // Step 0: validate item code
    if (questionIndex === 0){
        if (!arrayOfDrinkObj.includes(answerGiven)){
            communicationDiv.innerText = "The value you inputted is not part of the code, Please fill in correctly"
            return;
        }
        AnswersSubmitted.push(answerGiven); // push after validation
        questionIndex++;
        InputElt.value = ""
        InputElt.placeholder = arrayOfQuests[questionIndex];
        return;
    }

    // Step 1: validate quantity
    if (questionIndex === 1){
        let selectedDrink = AnswersSubmitted[0]
        let drinkSelected = DrinkObjects[selectedDrink];
        let quantity = Number(answerGiven);

        if (isNaN(quantity) || quantity <= 0){
            communicationDiv.innerText = "Please enter a valid number for quantity";
            return;
        }

        if (quantity > drinkSelected.inStock){
            // console.log('the if block')
            communicationDiv.innerText = "Sorry we are short in stock of that we only have " +  drinkSelected.inStock;
            return;
        }

        // push only after validation
        AnswersSubmitted.push(quantity);
        console.log('the else block')
        communicationDiv.innerText = 'U have selected well'
        questionIndex++;
        InputElt.value = ""
        InputElt.placeholder = arrayOfQuests[questionIndex];
        console.log(arrayOfQuests[questionIndex]);
        return;
    }

    // Step 2: validate money
    if (questionIndex === 2){
        // make sure not negative and convert to number first
        let moneyInputted = Number(answerGiven);
        if (moneyInputted <= 0 || isNaN(moneyInputted)){
            communicationDiv.innerText = "Please enter a valid number for money";
            return;
        }

        AnswersSubmitted.push(moneyInputted); // push after validation

        let quant = AnswersSubmitted[1];
        let objectSelected = DrinkObjects[AnswersSubmitted[0]];

        let totalPrice = quant * objectSelected.price;

        if (moneyInputted < totalPrice){
            AnswersSubmitted.pop(); // bc the last value is erroneous
            InputElt.value = "";
            InputElt.placeholder = arrayOfQuests[questionIndex]
            communicationDiv.innerText = "Sorry but the money you entered doesn't cover the thing you want to buy";
            return;
        }

        // lets update the item from the localstorage
        DrinkObjects[AnswersSubmitted[0]].inStock -= quant
        localStorage.setItem('drinks' , JSON.stringify(DrinkObjects))

        // setting everything back to normal
        AnswersSubmitted = [];
        questionIndex = 0;
        InputElt.value = "";
        InputElt.placeholder = arrayOfQuests[questionIndex];

        let change = moneyInputted - totalPrice;
        if (change === 0){
            communicationDiv.innerText = 'Thank you for buying , Hope you enjoy it'
        }
        else{
            communicationDiv.innerText = 'Thank you, here is your change ' + change + '$'; 
        }

        RenderElements();
    }
}

form.addEventListener('submit' , PaymentStarter );

// the exit button is unique
const ExitBtn = document.getElementById('exit-btn');

ExitBtn.addEventListener('click' , (e) => {
    e.stopPropagation();
    e.preventDefault();  // u need this bc when u click any button by default the browser will by default cause the form to submit
    // console.log(communicationDiv);
    communicationDiv.innerText = 'Welcome to the store';
    questionIndex = 0;
    InputElt.placeholder = arrayOfQuests[questionIndex];
    InputElt.value = '';
})

// comments :
// dont push sthg before validation
// and the fact that u have to see through every situation is not nice
