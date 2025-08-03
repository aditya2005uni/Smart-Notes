const express=require('express');
const app=express();

app.use(express.json());  //middleware
app.use(express.static('public'));

const {readFile,writeFile}=require('./file');
const port=3000;

//1 post notes
app.post("/createNotes",(req,res)=>{
    const notes=readFile();
    const new_note={
        id:notes.length+1,
        title:req.body.title,
        content:req.body.content,
        createdAt:new Date().toISOString(),
        deleted:false
    };
    notes.push(new_note);
    writeFile(notes);
    res.status(201).json({
        msg:"Notes created successfully"
    });
});



//2 GET all notes (only non deleted)
app.get('/notes',(req,res)=>{
    const notes=readFile();
    const activeNotes=[];

    for(let ind=0; ind<notes.length;ind++){
        const note=notes[ind];
        if(!note.deleted){
            activeNotes.push(note);
        }
    }
    res.status(200).json(activeNotes);
});



//3 get notes by id
app.get("/notes/:id",(req,res)=>{
    const notes=readFile();
    const notesid=parseInt(req.params.id);
    for(let ind=0;ind<notes.length;ind++){
        const note=notes[ind];
        if(note.id==notesid && !note.deleted){
            return res.status(200).json(note);
        }
    }
    res.status(400).json({
        msg:"Notes not found"
    });
});


//4 put update a note
app.put("/notes/:id",(req,res)=>{
    const notes=readFile();
    const notesid=parseInt(req.params.id);
    for(let ind=0;ind<notes.length;ind++){
        const note=notes[ind];
        if(note.id==notesid && !note.deleted){
            console.log("Before update: ",note);
            
            note.title=req.body.title;
            note.content=req.body.content;
            console.log("updated Note: ",note);
            
            return res.status(200).json({
                msg:"Notes updated successfully"
            })
        }
    }
    res.status(400).json({
        msg:"Notes not found"
    });
});



//5 delete(soft)
app.delete("/notes/:id",(req,res)=>{
    const notes=readFile();
    const notesid=parseInt(req.params.id);

    for(let ind=0;ind<notes.length;ind++){
        const note=notes[ind];
        if(note.id==notesid && !note.deleted){
            note.deleted=true;
            writeFile(notes);
            
            return res.status(200).json({
                msg:"Notes updated successfully"
            })
        }
    }
    res.status(400).json({
        msg:"Notes not found"
    });

});



//6 get trashed note
app.get("/trashedNotes",(req,res)=>{
    const notes=readFile();
    const trashednote=[];
    for(let ind=0;ind<notes.length;ind++){
        const note=notes[ind];
        if(note.deleted==true){
            trashednote.push(note);
        }
    }
    res.status(200).json(trashednote);
});

//7  Restore a Trashed Note - PATCH /notes/:id/restore
app.patch("/trashednotes/:id/restore", (req, res) => {
    const notes = readFile();
    const note_id = parseInt(req.params.id);
    
    for (let index = 0; index < notes.length; index++) {
        const note = notes[index];
        if (note.id === note_id && note.deleted) {
            note.deleted = false;
            writeFile(notes);
            return res.status(200).json({
                msg: "Note restored successfully"
            });
        }
    }
    
    res.status(404).json({
        msg: "Note not found in trash"
    });
});



// 8. Permanently Delete a Note - DELETE /notes/:id/force
app.delete("/notes/:id/force", (req, res) => {
    const notes = readFile();
    const note_id = parseInt(req.params.id);
    
    for (let index = 0; index < notes.length; index++) {
        const note = notes[index];
        if (note.id === note_id) {
            notes.splice(index, 1);
            writeFile(notes);
            return res.status(200).json({
                msg: "Note permanently deleted"
            });
        }
    }
    
    res.status(404).json({
        msg: "Note not found"
    });
});




// 9. Search Notes by Keyword - GET /notes/search/:keyword
app.get("/notes/search/:keyword", (req, res) => {
    const notes = readFile();
    const keyword = req.params.keyword.toLowerCase();
    const searchResults = [];
    
    for (let index = 0; index < notes.length; index++) {
        const note = notes[index];
        if (!note.deleted && 
            (note.title.toLowerCase().includes(keyword) || 
             note.content.toLowerCase().includes(keyword))) {
            searchResults.push(note);
        }
    }
    
    if (searchResults.length > 0) {
        return res.status(200).json(searchResults);
    } else {
        return res.status(404).json({
            msg: "No notes found"
        });
    }
});

// 10. Bulk Delete Notes - DELETE /notes
app.delete("/notes", (req, res) => {
    const notes = readFile();
    const idsToDelete = req.body.ids;
    
    if (!idsToDelete || !Array.isArray(idsToDelete)) {
        return res.status(400).json({
            msg: "Please provide valid array of IDs"
        });
    }
    
    let deletedCount = 0;
    for (let index = 0; index < notes.length; index++) {
        const note = notes[index];
        if (idsToDelete.includes(note.id) && !note.deleted) {
            note.deleted = true;
            deletedCount++;
        }
    }
    
    writeFile(notes);
    res.status(200).json({
        msg: `${deletedCount} notes deleted`
    });
});






app.get('/',(req,res)=>{
    res.send("welcome to Smart Notes API");
});

app.get('/home',(req,res)=>{
    res.end("Smart Notes home");
});

app.listen(port,()=>{
    console.log("Smart Notes server running on port",port);  
});









