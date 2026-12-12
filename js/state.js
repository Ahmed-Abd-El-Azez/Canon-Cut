export function createTrackerState(franchiseId){
    const storageKey = `loreprep_completed_${franchiseId}`;

    function loadCompleted(){
        try{
            const raw = localStorage.getItem(storageKey)
            return raw? new Set(JSON.parse(raw)):new Set();
        }
        catch{
            return new Set();
        }
    }

    function saveCompleted(completedSet){
        localStorage.setItem(storageKey, JSON.stringify([...completedSet]));
    }

    const state = {
        sortedBy: "release",
        tier:"all",
        medium:"all",
        search:"",
        spoilerShield: true,
        completedSet : loadCompleted()
    };

    return {
        state,
        toggleCompleted(entryId){
            if(state.completedSet.has(entryId)){
                state.completedSet.delete(entryId);
            }
            else{
                state.completedSet.add(entryId);
            }
            saveCompleted(state.completedSet)
        },
        resetProgress(){
            state.completedSet.clear();
            localStorage.removeItem(storageKey);
        },
        updateFilter(key,value){
            state[key] = value;
        }
    };
}