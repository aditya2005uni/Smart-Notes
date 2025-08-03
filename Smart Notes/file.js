const fs=require('fs');
const path=require('path');

const notesFilePath=path.join(__dirname,'notes.json');

const readFile=()=>{
    try{
        if(!fs.existsSync(notesFilePath)){
            fs.writeFileSync(notesFilePath,JSON.stringify([],null,2));    
        }
        const data=fs.readFileSync(notesFilePath,'utf-8');
        return JSON.parse(data);
    }catch(error){
        console.error("error reading notes file:",error);
        return [];
    }
};

const writeFile=(notes)=>{
    try{
        fs.writeFileSync(notesFilePath,JSON.stringify(notes,null,2));
        console.log("notes saved succesfully");
    }catch(error){
        console.error("error Writing to notes file:",error);
    }
};

module.exports={readFile,writeFile};