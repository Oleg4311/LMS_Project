export function getShuffledArr(array) {
    let result = [], source = array.concat([]);

    while (source.length) {
      let index = Math.floor((Math.random()-0.5) * source.length);
      result.push(source.splice(index, 1)[0]);
   }

    if(result === array){
        result.reverse();
    }

    return result;
  }

export function getPairs(arr, num = 2){
      const res = getShuffledArr(arr)
      let pairs = [];
      for (let i = 0; i < res.length; i=i+num) {
        if(res.length % 2 === 0){
        pairs.push(res.slice(i, i+num).map((el) => el.name + ' ' + el.surname));
        } else {
          const popped = res.pop();
          pairs.push(res.slice(i, i+num).map((el) => el.name + ' ' + el.surname));
          pairs.at(-1).push(popped.name + ' ' + popped.surname)
        }
      }
      return pairs;
  }


export function getJustPairs(arr){
    const res = getShuffledArr(arr)
    const pairs = [];
    for (let i = 0; i < res.length/2; i++) {
      if(res.length % 2 === 0){
        pairs.push([res[2*i].name + ' ' + res[2*i].surname, res[2*i+1].name + ' ' + res[2*i+1].surname])
      } else {
        const popped = res.pop();
        pairs.push([res[2*i].name + ' ' + res[2*i].surname, res[2*i+1].name + ' ' + res[2*i+1].surname])
        pairs.at(-1).push(popped.name + ' ' + popped.surname)
      }
    }
    return pairs;
}
