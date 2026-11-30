import React, { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { initGroupAC } from '../../store/group/actionsCreators';
import { initPairsAC } from '../../store/pairs/actionsCreators';
import { initUserInfoAC } from '../../store/userInfo/actionsCreators';
import FormDialog from '../form/Form';
import { getPairs, getJustPairs } from '../../utils/pairs';


export default function ButtonSendPairs() {

    const dispatch = useDispatch();

    const {id} = useParams();
    
    const group = useSelector((store) => store.group);
    const users = useSelector((store) => store.userInfo);
    const myGroup = group[0]?.Users;
    const myGroupName = group[0]?.name;


    const getMyPairs = (num) => {
      if (group.length) {
        let myArrPairs = [];
        for (let index = 0; index < 12; index++) {
          if(index < 8){
          let row = getJustPairs(users);
          myArrPairs.push(row)
        } else {
        let row = getPairs(users, num);
          myArrPairs.push(row)
        }
      }
        return myArrPairs;
      }
      }
    
      
      const putCurrentArr = async (num) => {
        
        const getArr = getMyPairs(num);
          
          const response = await fetch(
            `/pairs/`,
              {
                  method: "POST",
                  headers: {
                      "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                      data: getArr?.length ? getArr : [],
                      group_id: id,
                      group_name: myGroupName || "TestName",
                  }),
              }
              )
              dispatch(initPairsAC())
      };
      
      
      const handleClick = (num) => {
        putCurrentArr(num);
        dispatch(initPairsAC());
        dispatch(initUserInfoAC(id));
      }
      

    //     const thisHandleClick = useCallback(
    //   (num) => {
    //     putCurrentArr(num);
    //     // dispatch(initPairsAC());
    //     // dispatch(initUserInfoAC(id));
    //   },
    //   [],
    // )

      React.useEffect(() => {
        dispatch(initGroupAC(id));
        dispatch(initPairsAC());
        dispatch(initUserInfoAC(id));
      }, []);

  return (
      <>
        {/* <Button size="small" onClick={() => {handleClick()}}>
          Создать пары
        </Button> */}
        <FormDialog handleClick={handleClick}/>    
      </>
  );
}