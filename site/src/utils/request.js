export const loadRemoteData = async (source) => {
  try {
    const rsp = await fetch(source)
    if (rsp.ok) {
      return await rsp.json()
    }
    throw new Error(rsp.statusText)
  } catch (error) {
    console.log('Request Failed', error)
  }
}
