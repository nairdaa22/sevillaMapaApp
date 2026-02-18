//DATOS PRIMITIVOS
let num: number = 7;
let binary: number = 0b1010010;
let hex: number = 0xfe12;

let isActive: string = 'true';

//TIPO ANY
let data: any = 56;
data = 'hola';

//ARRAYS
const names: string[] = [];
names.push('hello');

let names2 = 'hello';
//names2 = 23;

//OBJETOS
let car: object = {
  brand: 'toyota',
  model: 'corola',
  year: '2000',
};

car = {
  new: true,
};

//UNIONES
let myId: number | string = 29;
myId = 'hello';

//type para definir tipos de TS
type id = number | string;
let userId: id = '22222F';
userId = 25;

//Arrays y uniones
let arr: (number | string | boolean)[] = [10, 'daf', true];
arr = [false, 'adios'];

//Literales
type stateLoading = 'loading';
type stateError = 'error';
type state = stateLoading | stateError;

let stateLoading: stateLoading = 'loading';

let state: state = 'error';
state = 'loading';

//Intesecciones
type manga = {
  tittle: string;
  pages: number;
};
type movie = {
  tittle: string;
  duration: number;
  hasOscars: boolean;
};
type anime = movie & manga;

const giant: anime = {
  tittle: 'Giant',
  duration: 180,
  hasOscars: false,
  pages: 100,
};

/*type data = number | string;
let num2: data = 32;
num2="hola"*/

//FUNCIONES
function sum(n1: number, n2: number): number {
  return n1 + n2;
}

let result: number = sum(10, 20);

const toUpper = (str: string) => str.toUpperCase();
let str: string = toUpper('hola');

//FUNCIONES GENERICAS, definimos el dato en tiempo de ejecucion
function getFirstElement<T>(array: T[]) {
  return array[0];
}

const numArr: number[] = [10, 3, 4];
let first = getFirstElement(numArr);

console.log(first);

const numStr: string[] = ['hello', '3', '4'];
let firstStr = getFirstElement(numStr);

//INTERFACES: Restringe los objetos, crea el molde de estos
interface Director<T> {
  name: string;
  age: number;
  data: T;
}

const director1: Director<string> = {
  name: 'Peter',
  age: 60,
  data: 'sadf',
};

//INTERFACES QUE EXTIENDAD DE OTRAS "extends"
interface PersonInterface {
  name: string;
  age: number;
}
interface WorkerInterface extends PersonInterface {
  salary: number;
}

const w2: WorkerInterface = {
  salary: 2000,
  name: 'JP',
  age: 34,
};

//INTERFACES INTEGRACION CON CLASES usando "implements"
/*interface IVideo {
  tittle: string;
}

class Movie implements IVideo {
  constructor(
    public tittle: string,
    private duration: number,
    readonly hasOscars: boolean,
  ) {}
  getDuration() {
    return this.duration;
  }
}

const movie = new Movie('The thing', 90, true);*/

//genericos en interfaces y clases
interface Director<T> {
  name: string;
  age: number;
  data: T;
}

interface IVideo<T> {
  tittle: string;
  director: Director<T>;
  getDuration(): number;
}

class Movie implements IVideo<string> {
  constructor(
    public tittle: string,
    private duration: number,
    public director: Director<string>,
  ) {
    ((tittle = ''), (duration = 0));
  }
  getDuration() {
    return this.duration;
  }
}

const director2: Director<string>= {
    name:"Peter",
    age:53,
    data:"won 0 Oscars",
}

const movie = new Movie('The thing', 90, director2);
